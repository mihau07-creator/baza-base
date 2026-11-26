from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, desc, case, literal_column, table, text
from typing import Optional
from datetime import datetime
from fastapi.responses import StreamingResponse
import hmac
import os
import io
import json
import time
import threading
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

from .database import get_db
from . import models

SCOPES = ['https://www.googleapis.com/auth/drive.readonly']
SERVICE_ACCOUNT_FILE = os.path.join(os.path.dirname(__file__), 'google_credentials.json')

_drive_lock = threading.Lock()
_drive_service = None
_drive_initialized = False


def get_drive_service():
    """Leniwa inicjalizacja klienta Google Drive API (dopiero przy pierwszym pobraniu pliku)."""
    global _drive_service, _drive_initialized
    if _drive_initialized:
        return _drive_service
    with _drive_lock:
        if _drive_initialized:
            return _drive_service
        google_creds_env = os.getenv("GOOGLE_CREDENTIALS_JSON")
        try:
            if google_creds_env:
                creds_info = json.loads(google_creds_env)
                creds = service_account.Credentials.from_service_account_info(creds_info, scopes=SCOPES)
                _drive_service = build('drive', 'v3', credentials=creds)
                print("Udało się podłączyć do Google Drive API (przez Cloud ENV)!")
            elif os.path.exists(SERVICE_ACCOUNT_FILE):
                creds = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPES)
                _drive_service = build('drive', 'v3', credentials=creds)
                print("Udało się podłączyć do Google Drive API (przez lokalny plik)!")
        except Exception as e:
            print(f"Błąd inicjalizacji Google Drive API: {e}")
        _drive_initialized = True
        return _drive_service


_cache_lock = threading.Lock()
_cache_store = {}
_CACHE_MAX_ENTRIES = 128


def _cache_get(key, ttl_seconds: int):
    now = time.monotonic()
    with _cache_lock:
        entry = _cache_store.get(key)
        if entry is None:
            return None
        ts, value = entry
        if now - ts > ttl_seconds:
            _cache_store.pop(key, None)
            return None
        return value


def _cache_set(key, value):
    now = time.monotonic()
    with _cache_lock:
        if len(_cache_store) >= _CACHE_MAX_ENTRIES and key not in _cache_store:
            oldest_key = min(_cache_store, key=lambda k: _cache_store[k][0])
            _cache_store.pop(oldest_key, None)
        _cache_store[key] = (now, value)


def _parse_date_range(date_from: Optional[str], date_to: Optional[str]):
    d_from_obj = None
    d_to_obj = None
    if date_from:
        try:
            d_from_obj = datetime.strptime(date_from, "%Y-%m-%d")
        except ValueError:
            pass
    if date_to:
        try:
            d_to_obj = datetime.strptime(date_to, "%Y-%m-%d").replace(hour=23, minute=59, second=59)
        except ValueError:
            pass
    return d_from_obj, d_to_obj


def _apply_order_filters(query, d_from_obj, d_to_obj, source: Optional[str], client: Optional[str]):
    if d_from_obj:
        query = query.filter(models.Order.date >= d_from_obj)
    if d_to_obj:
        query = query.filter(models.Order.date <= d_to_obj)
    if source:
        query = query.filter(models.Order.source == source)
    if client:
        search_client = f"%{client}%"
        query = query.filter(
            (models.Order.client_name.ilike(search_client)) |
            (models.Order.nip.ilike(search_client))
        )
    return query


def _date_bucket_expr(db: Session, group_by_day: bool):
    dialect_name = db.get_bind().dialect.name
    if dialect_name == "postgresql":
        fmt = "YYYY-MM-DD" if group_by_day else "YYYY-MM"
        return func.to_char(models.Order.date, fmt)
    fmt = "%Y-%m-%d" if group_by_day else "%Y-%m"
    return func.strftime(fmt, models.Order.date)


_drive_cache_lock = threading.Lock()
_drive_cache_store = {}
_DRIVE_CACHE_MAX_ENTRIES = 512
_DRIVE_CACHE_TTL_SECONDS = 3600


def _drive_cache_get(key):
    now = time.monotonic()
    with _drive_cache_lock:
        entry = _drive_cache_store.get(key)
        if entry is None:
            return None
        ts, value = entry
        if now - ts > _DRIVE_CACHE_TTL_SECONDS:
            _drive_cache_store.pop(key, None)
            return None
        return value


def _drive_cache_set(key, value):
    now = time.monotonic()
    with _drive_cache_lock:
        if len(_drive_cache_store) >= _DRIVE_CACHE_MAX_ENTRIES and key not in _drive_cache_store:
            oldest_key = min(_drive_cache_store, key=lambda k: _drive_cache_store[k][0])
            _drive_cache_store.pop(oldest_key, None)
        _drive_cache_store[key] = (now, value)


def _escape_drive_q(value: str) -> str:
    return value.replace("\\", "\\\\").replace("'", "\\'")


_fts_ready_engines = set()


def _is_fts_available(db: Session) -> bool:
    bind = db.get_bind()
    if bind.dialect.name != "sqlite":
        return False
    bind_key = id(bind)
    if bind_key in _fts_ready_engines:
        return True
    row = db.execute(text("SELECT 1 FROM sqlite_master WHERE type='table' AND name='orders_fts'")).first()
    if row:
        _fts_ready_engines.add(bind_key)
        return True
    return False


router = APIRouter(prefix="/api")

security = HTTPBearer()
optional_security = HTTPBearer(auto_error=False)
PASSWORD = os.getenv("APP_PASSWORD", "archiwum2025")

_auth_lock = threading.Lock()
_auth_failures = {}
_AUTH_MAX_FAILS = 10
_AUTH_WINDOW_SECONDS = 300


def _get_client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _check_password(request: Request, candidate: Optional[str]) -> str:
    ip = _get_client_ip(request)
    now = time.monotonic()
    cutoff = now - _AUTH_WINDOW_SECONDS

    with _auth_lock:
        recent = [ts for ts in _auth_failures.get(ip, []) if ts > cutoff]
        if recent:
            _auth_failures[ip] = recent
        else:
            _auth_failures.pop(ip, None)

        if len(recent) >= _AUTH_MAX_FAILS:
            raise HTTPException(
                status_code=429,
                detail="Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za kilka minut.",
            )

    if not candidate or not hmac.compare_digest(candidate, PASSWORD):
        with _auth_lock:
            recent = [ts for ts in _auth_failures.get(ip, []) if ts > cutoff]
            recent.append(now)
            _auth_failures[ip] = recent
        raise HTTPException(status_code=401, detail="Nieprawidlowe haslo")

    with _auth_lock:
        _auth_failures.pop(ip, None)
    return candidate


def verify_token(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)):
    return _check_password(request, credentials.credentials)


@router.get("/auth/check", dependencies=[Depends(verify_token)])
def auth_check():
    return {"status": "ok"}


@router.get("/search", dependencies=[Depends(verify_token)])
def search_orders(
    q: Optional[str] = None,
    nip: Optional[str] = None,
    email: Optional[str] = None,
    phone: Optional[str] = None,
    client: Optional[str] = None,
    product: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    source: Optional[str] = None,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    d_from_obj, d_to_obj = _parse_date_range(date_from, date_to)
    query = _apply_order_filters(db.query(models.Order), d_from_obj, d_to_obj, source, client)

    if product:
        search_product = f"%{product}%"
        query = query.filter(
            models.Order.items.any(
                (models.Item.name.ilike(search_product)) |
                (models.Item.sku.ilike(search_product))
            )
        )

    if q:
        use_fts = _is_fts_available(db)
        search_terms = q.strip().split()
        for idx, term in enumerate(search_terms):
            if use_fts and len(term) >= 3:
                safe_term = term.replace('"', '""')
                param_name = f"fts_term_{idx}"
                fts_subq = (
                    db.query(literal_column("order_id"))
                    .select_from(table("orders_fts"))
                    .filter(text(f"orders_fts MATCH :{param_name}").params(**{param_name: f'"{safe_term}"'}))
                )
                query = query.filter(models.Order.id.in_(fts_subq))
            else:
                t_search = f"%{term}%"
                query = query.filter(
                    (models.Order.id.ilike(t_search)) |
                    (models.Order.client_name.ilike(t_search)) |
                    (models.Order.email.ilike(t_search)) |
                    (models.Order.phone.ilike(t_search)) |
                    (models.Order.nip.ilike(t_search)) |
                    (models.Order.address.ilike(t_search))
                )

    if nip:
        query = query.filter(models.Order.nip.ilike(f"%{nip}%"))
    if email:
        query = query.filter(models.Order.email.ilike(f"%{email}%"))
    if phone:
        query = query.filter(models.Order.phone.ilike(f"%{phone}%"))

    has_filters = any([q, nip, email, phone, client, product, d_from_obj, d_to_obj, source])
    if not has_filters:
        cached_total = _cache_get("search_total_all", 60)
        if cached_total is not None:
            total_count = cached_total
        else:
            total_count = query.with_entities(func.count(models.Order.id)).scalar() or 0
            _cache_set("search_total_all", total_count)
    else:
        total_count = query.with_entities(func.count(models.Order.id)).scalar() or 0

    orders = (
        query.order_by(models.Order.date.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "total": total_count,
        "page": page,
        "limit": limit,
        "data": orders
    }


@router.get("/order/{order_id}", dependencies=[Depends(verify_token)])
def get_order_details(order_id: str, db: Session = Depends(get_db)):
    order = db.query(models.Order).options(joinedload(models.Order.items)).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return {
        "id": order.id,
        "client_name": order.client_name,
        "email": order.email,
        "phone": order.phone,
        "nip": order.nip,
        "address": order.address,
        "date": order.date,
        "total": order.total,
        "currency": order.currency,
        "source": order.source,
        "shipping_method": order.shipping_method,
        "shipping_cost": order.shipping_cost,
        "invoice_number": order.invoice_number,
        "receipt_number": order.receipt_number,
        "invoice_path": order.invoice_path,
        "receipt_path": order.receipt_path,
        "items": [
            {
                "name": item.name,
                "quantity": item.quantity,
                "price": item.price,
                "sku": item.sku
            } for item in order.items
        ]
    }


@router.get("/stats/sales", dependencies=[Depends(verify_token)])
def get_sales_stats(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    source: Optional[str] = None,
    client: Optional[str] = None,
    product: Optional[str] = None,
    db: Session = Depends(get_db)
):
    cache_key = ("stats_sales", date_from or "", date_to or "", source or "", client or "", product or "")
    cached = _cache_get(cache_key, 60)
    if cached is not None:
        return cached

    d_from_obj, d_to_obj = _parse_date_range(date_from, date_to)

    # Determine grouping: Day vs Month
    group_by_day = False
    if d_from_obj and d_to_obj:
        if (d_to_obj - d_from_obj).days <= 90:
            group_by_day = True
    elif d_from_obj and not d_to_obj:
        if (datetime.now() - d_from_obj).days <= 90:
            group_by_day = True

    period_expr = _date_bucket_expr(db, group_by_day).label("period")
    stats = {}

    if product:
        search_product = f"%{product}%"
        query = (
            db.query(
                period_expr,
                func.coalesce(func.sum(models.Item.quantity * models.Item.price), 0.0),
                func.coalesce(func.sum(models.Item.quantity), 0),
                func.count(models.Item.id),
            )
            .join(models.Order)
            .filter(models.Order.date.isnot(None))
            .filter((models.Item.name.ilike(search_product)) | (models.Item.sku.ilike(search_product)))
        )
        query = _apply_order_filters(query, d_from_obj, d_to_obj, source, client)
        rows = query.group_by(period_expr).order_by(period_expr).all()

        for period_key, total_sales, total_qty, row_count in rows:
            if not period_key:
                continue
            stats[period_key] = {
                "total_sales": float(total_sales or 0.0),
                "quantity": int(total_qty or 0),
                "count": int(row_count or 0),
            }
    else:
        order_query = (
            db.query(
                period_expr,
                func.coalesce(func.sum(models.Order.total), 0.0),
                func.count(models.Order.id),
            )
            .filter(models.Order.date.isnot(None))
        )
        order_query = _apply_order_filters(order_query, d_from_obj, d_to_obj, source, client)
        for period_key, total_sales, order_count in order_query.group_by(period_expr).order_by(period_expr).all():
            if not period_key:
                continue
            stats[period_key] = {
                "total_sales": float(total_sales or 0.0),
                "quantity": 0,
                "count": int(order_count or 0),
            }

        qty_query = (
            db.query(
                period_expr,
                func.coalesce(func.sum(models.Item.quantity), 0),
            )
            .join(models.Order)
            .filter(models.Order.date.isnot(None))
            .filter(~models.Item.name.ilike("%wysyłka%"), ~models.Item.name.ilike("%GLS%"))
        )
        qty_query = _apply_order_filters(qty_query, d_from_obj, d_to_obj, source, client)
        for period_key, total_qty in qty_query.group_by(period_expr).order_by(period_expr).all():
            if not period_key:
                continue
            if period_key not in stats:
                stats[period_key] = {"total_sales": 0.0, "quantity": 0, "count": 0}
            stats[period_key]["quantity"] = int(total_qty or 0)

    result = [
        {
            "month": date_k,
            "total_sales": stats[date_k]["total_sales"],
            "quantity": stats[date_k]["quantity"],
            "count": stats[date_k]["count"]
        }
        for date_k in sorted(stats.keys())
    ]

    _cache_set(cache_key, result)
    return result


@router.get("/stats/products", dependencies=[Depends(verify_token)])
def get_top_products(
    limit: int = 10,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    source: Optional[str] = None,
    client: Optional[str] = None,
    product: Optional[str] = None,
    sort_by: str = "qty",  # 'qty' or 'value'
    db: Session = Depends(get_db)
):
    cache_key = ("stats_products", limit, date_from or "", date_to or "", source or "", client or "", product or "", sort_by)
    cached = _cache_get(cache_key, 60)
    if cached is not None:
        return cached

    d_from_obj, d_to_obj = _parse_date_range(date_from, date_to)
    query = db.query(
        models.Item.name,
        func.sum(models.Item.quantity).label("total_qty"),
        func.sum(models.Item.quantity * models.Item.price).label("total_val")
    ).join(models.Order).filter(models.Order.date.isnot(None))

    query = _apply_order_filters(query, d_from_obj, d_to_obj, source, client)

    if product:
        search_product = f"%{product}%"
        query = query.filter(
            (models.Item.name.ilike(search_product)) |
            (models.Item.sku.ilike(search_product))
        )

    query = query.filter(
        ~models.Item.name.ilike("%wysyłka%"),
        ~models.Item.name.ilike("%GLS%")
    )

    query = query.group_by(models.Item.name)

    if sort_by == "value":
        query = query.order_by(desc("total_val"))
    else:
        query = query.order_by(desc("total_qty"))

    top_products = query.limit(limit).all()

    result = [
        {"name": row.name, "quantity": row.total_qty, "revenue": row.total_val}
        for row in top_products
    ]
    _cache_set(cache_key, result)
    return result


@router.get("/stats/summary", dependencies=[Depends(verify_token)])
def get_stats_summary(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    source: Optional[str] = None,
    client: Optional[str] = None,
    product: Optional[str] = None,
    db: Session = Depends(get_db)
):
    cache_key = ("stats_summary", date_from or "", date_to or "", source or "", client or "", product or "")
    cached = _cache_get(cache_key, 60)
    if cached is not None:
        return cached

    d_from_obj, d_to_obj = _parse_date_range(date_from, date_to)
    query = db.query(models.Item).join(models.Order).filter(models.Order.date.isnot(None))
    query = _apply_order_filters(query, d_from_obj, d_to_obj, source, client)

    if product:
        search_product = f"%{product}%"
        query = query.filter(
            (models.Item.name.ilike(search_product)) |
            (models.Item.sku.ilike(search_product))
        )

    is_shipping = (models.Item.name.ilike("%wysyłka%")) | (models.Item.name.ilike("%GLS%"))
    is_product = (~models.Item.name.ilike("%wysyłka%")) & (~models.Item.name.ilike("%GLS%"))

    summary_row = query.with_entities(
        func.coalesce(func.sum(case((is_product, models.Item.quantity * models.Item.price), else_=0.0)), 0.0),
        func.coalesce(func.sum(case((is_product, models.Item.quantity), else_=0)), 0),
        func.coalesce(func.sum(case((is_shipping, models.Item.quantity * models.Item.price), else_=0.0)), 0.0),
    ).first()

    result = {
        "revenue": float(summary_row[0] or 0.0),
        "quantity": int(summary_row[1] or 0),
        "shipping_cost": float(summary_row[2] or 0.0),
    }
    _cache_set(cache_key, result)
    return result


@router.get("/sources", dependencies=[Depends(verify_token)])
def get_sources(db: Session = Depends(get_db)):
    cached = _cache_get("sources_all", 300)
    if cached is not None:
        return cached

    sources = db.query(models.Order.source).distinct().filter(models.Order.source != "").all()
    result = [s[0] for s in sources if s[0]]
    _cache_set("sources_all", result)
    return result


@router.get("/files/{order_id}/{file_type}")
def get_file(
    order_id: str,
    file_type: str,
    request: Request,
    token: Optional[str] = Query(None),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(optional_security),
    db: Session = Depends(get_db),
):
    resolved_token = credentials.credentials if credentials else token
    _check_password(request, resolved_token)

    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Zamowienie nie znalezione")

    doc_num = order.invoice_number if file_type == "invoice" else order.receipt_number
    if not doc_num:
        raise HTTPException(status_code=404, detail="Brak numeru dokumentu w bazie")

    drive_service = get_drive_service()
    if not drive_service:
        raise HTTPException(status_code=500, detail="Brak polaczenia z Dyskiem Google")

    cache_key = (order_id, file_type)
    cached_file = _drive_cache_get(cache_key)
    if cached_file:
        file_id, file_name = cached_file
    else:
        clean_num_1 = doc_num.replace('/', '_').replace('\\', '_')
        clean_num_2 = doc_num.replace('/', '-')

        q_doc = _escape_drive_q(doc_num)
        q_c1 = _escape_drive_q(clean_num_1)
        q_c2 = _escape_drive_q(clean_num_2)
        q_ord = _escape_drive_q(order_id)

        query = f"mimeType='application/pdf' and (name contains '{q_doc}' or name contains '{q_c1}' or name contains '{q_c2}')"
        results = drive_service.files().list(q=query, pageSize=1, fields="files(id, name)").execute()
        items = results.get('files', [])

        if not items:
            query_fallback = f"mimeType='application/pdf' and name contains '{q_ord}'"
            results = drive_service.files().list(q=query_fallback, pageSize=1, fields="files(id, name)").execute()
            items = results.get('files', [])

        if not items:
            raise HTTPException(status_code=404, detail="Plik nie zostal odnaleziony na Dysku Google")

        file_id = items[0]['id']
        file_name = items[0]['name']
        _drive_cache_set(cache_key, (file_id, file_name))

    drive_request = drive_service.files().get_media(fileId=file_id)
    fh = io.BytesIO()
    downloader = MediaIoBaseDownload(fh, drive_request)
    done = False
    while done is False:
        status, done = downloader.next_chunk()

    fh.seek(0)
    return StreamingResponse(fh, media_type="application/pdf", headers={"Content-Disposition": f"inline; filename={file_name}"})

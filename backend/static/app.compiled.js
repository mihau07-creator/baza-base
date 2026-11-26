const {
  useState,
  useEffect,
  useRef
} = React;

// Globalny interceptor Fetch (automatycznie dokleja hasło do zapytań)
const originalFetch = window.fetch;
window.fetch = function () {
  let [resource, config] = arguments;
  if (typeof resource === 'string' && resource.startsWith('/api/') && !resource.includes('token=')) {
    config = config || {};
    config.headers = config.headers || {};
    config.headers['Authorization'] = 'Bearer ' + localStorage.getItem('app_password');
  }
  return originalFetch.apply(this, [resource, config]);
};

// Leniwe ładowanie Recharts dopiero po otwarciu zakładki Statystyki
let rechartsPromise = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Nie udało się załadować ${src}`));
    document.head.appendChild(s);
  });
}
function loadRecharts() {
  if (window.Recharts) return Promise.resolve(window.Recharts);
  if (!rechartsPromise) {
    rechartsPromise = loadScript('/libs/prop-types.js').then(() => loadScript('/libs/recharts.js')).then(() => window.Recharts);
  }
  return rechartsPromise;
}
const IconSearch = () => /*#__PURE__*/React.createElement("svg", {
  xmlns: "http://www.w3.org/2000/svg",
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("circle", {
  cx: "11",
  cy: "11",
  r: "8"
}), /*#__PURE__*/React.createElement("line", {
  x1: "21",
  y1: "21",
  x2: "16.65",
  y2: "16.65"
}));
const IconFileText = () => /*#__PURE__*/React.createElement("svg", {
  xmlns: "http://www.w3.org/2000/svg",
  width: "18",
  height: "18",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("path", {
  d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "14 2 14 8 20 8"
}), /*#__PURE__*/React.createElement("line", {
  x1: "16",
  y1: "13",
  x2: "8",
  y2: "13"
}), /*#__PURE__*/React.createElement("line", {
  x1: "16",
  y1: "17",
  x2: "8",
  y2: "17"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "10 9 9 9 8 9"
}));
const IconReceipt = () => /*#__PURE__*/React.createElement("svg", {
  xmlns: "http://www.w3.org/2000/svg",
  width: "18",
  height: "18",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("path", {
  d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"
}), /*#__PURE__*/React.createElement("path", {
  d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 17V7"
}));
const IconChevronDown = ({
  className
}) => /*#__PURE__*/React.createElement("svg", {
  className: className,
  xmlns: "http://www.w3.org/2000/svg",
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("polyline", {
  points: "6 9 12 15 18 9"
}));
const IconChevronUp = ({
  className
}) => /*#__PURE__*/React.createElement("svg", {
  className: className,
  xmlns: "http://www.w3.org/2000/svg",
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("polyline", {
  points: "18 15 12 9 6 15"
}));
const IconBarChart = () => /*#__PURE__*/React.createElement("svg", {
  xmlns: "http://www.w3.org/2000/svg",
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("line", {
  x1: "12",
  y1: "20",
  x2: "12",
  y2: "10"
}), /*#__PURE__*/React.createElement("line", {
  x1: "18",
  y1: "20",
  x2: "18",
  y2: "4"
}), /*#__PURE__*/React.createElement("line", {
  x1: "6",
  y1: "20",
  x2: "6",
  y2: "16"
}));
const IconList = () => /*#__PURE__*/React.createElement("svg", {
  xmlns: "http://www.w3.org/2000/svg",
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}, /*#__PURE__*/React.createElement("line", {
  x1: "8",
  y1: "6",
  x2: "21",
  y2: "6"
}), /*#__PURE__*/React.createElement("line", {
  x1: "8",
  y1: "12",
  x2: "21",
  y2: "12"
}), /*#__PURE__*/React.createElement("line", {
  x1: "8",
  y1: "18",
  x2: "21",
  y2: "18"
}), /*#__PURE__*/React.createElement("line", {
  x1: "3",
  y1: "6",
  x2: "3.01",
  y2: "6"
}), /*#__PURE__*/React.createElement("line", {
  x1: "3",
  y1: "12",
  x2: "3.01",
  y2: "12"
}), /*#__PURE__*/React.createElement("line", {
  x1: "3",
  y1: "18",
  x2: "3.01",
  y2: "18"
}));

// --- Components ---

function FilterBar({
  onFilterChange,
  sources,
  defaultRange = 'allTime',
  showProductFilter = false
}) {
  const formatDate = date => date.toISOString().split('T')[0];
  const getRange = type => {
    const end = new Date();
    const start = new Date();
    switch (type) {
      case 'today':
        break;
      case 'yesterday':
        start.setDate(start.getDate() - 1);
        end.setDate(end.getDate() - 1);
        break;
      case 'last7':
        start.setDate(start.getDate() - 7);
        break;
      case 'last14':
        start.setDate(start.getDate() - 14);
        break;
      case 'last28':
        start.setDate(start.getDate() - 28);
        break;
      case 'last30':
        start.setDate(start.getDate() - 30);
        break;
      case 'thisMonth':
        start.setDate(1);
        break;
      case 'lastMonth':
        start.setMonth(start.getMonth() - 1);
        start.setDate(1);
        end.setDate(0);
        break;
      case 'thisQuarter':
        {
          const quarter = Math.floor(start.getMonth() / 3);
          start.setMonth(quarter * 3);
          start.setDate(1);
          break;
        }
      case 'lastQuarter':
        {
          const prevQuarter = Math.floor(start.getMonth() / 3) - 1;
          if (prevQuarter < 0) {
            start.setFullYear(start.getFullYear() - 1);
            start.setMonth(9);
          } else {
            start.setMonth(prevQuarter * 3);
          }
          start.setDate(1);
          end.setTime(start.getTime());
          end.setMonth(end.getMonth() + 3);
          end.setDate(0);
          break;
        }
      case 'thisYear':
        start.setMonth(0, 1);
        break;
      case 'lastYear':
        start.setFullYear(start.getFullYear() - 1);
        start.setMonth(0, 1);
        end.setFullYear(end.getFullYear() - 1);
        end.setMonth(11, 31);
        break;
      case 'allTime':
        return {
          from: '',
          to: ''
        };
      case 'custom':
        return null;
      default:
        start.setDate(start.getDate() - 30);
    }
    return {
      from: formatDate(start),
      to: formatDate(end)
    };
  };
  const [rangeType, setRangeType] = useState(defaultRange);
  const [filters, setFilters] = useState(() => {
    const range = getRange(defaultRange);
    return {
      dateFrom: range ? range.from : '',
      dateTo: range ? range.to : '',
      source: '',
      client: '',
      product: ''
    };
  });
  const handleRangeChange = e => {
    const type = e.target.value;
    setRangeType(type);
    const range = getRange(type);
    if (range) {
      const newFilters = {
        ...filters,
        dateFrom: range.from,
        dateTo: range.to
      };
      setFilters(newFilters);
      onFilterChange(newFilters);
    }
  };
  const handleChange = (key, value) => {
    const newFilters = {
      ...filters,
      [key]: value
    };
    if (key === 'dateFrom' || key === 'dateTo') {
      setRangeType('custom');
    }
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  const handleReset = () => {
    const range = getRange('last30');
    const resetFilters = {
      dateFrom: range ? range.from : '',
      dateTo: range ? range.to : '',
      source: '',
      client: '',
      product: ''
    };
    setRangeType('last30');
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-4 items-center bg-gray-900/80 p-2 rounded-lg border border-gray-700 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "Zakres:"), /*#__PURE__*/React.createElement("select", {
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none",
    value: rangeType,
    onChange: handleRangeChange
  }, /*#__PURE__*/React.createElement("option", {
    value: "today"
  }, "Dzisiaj"), /*#__PURE__*/React.createElement("option", {
    value: "yesterday"
  }, "Od wczoraj"), /*#__PURE__*/React.createElement("option", {
    value: "last7"
  }, "Ostatnie 7 dni"), /*#__PURE__*/React.createElement("option", {
    value: "last14"
  }, "Ostatnie 14 dni"), /*#__PURE__*/React.createElement("option", {
    value: "last28"
  }, "Ostatnie 4 tygodnie (28 dni)"), /*#__PURE__*/React.createElement("option", {
    value: "last30"
  }, "Ostatnie 30 dni"), /*#__PURE__*/React.createElement("option", {
    value: "thisMonth"
  }, "Bie\u017C\u0105cy miesi\u0105c"), /*#__PURE__*/React.createElement("option", {
    value: "lastMonth"
  }, "Poprzedni miesi\u0105c"), /*#__PURE__*/React.createElement("option", {
    value: "thisQuarter"
  }, "Bie\u017C\u0105cy kwarta\u0142"), /*#__PURE__*/React.createElement("option", {
    value: "lastQuarter"
  }, "Poprzedni kwarta\u0142"), /*#__PURE__*/React.createElement("option", {
    value: "thisYear"
  }, "Bie\u017C\u0105cy rok"), /*#__PURE__*/React.createElement("option", {
    value: "lastYear"
  }, "Poprzedni rok"), /*#__PURE__*/React.createElement("option", {
    value: "allTime"
  }, "Od pocz\u0105tku"), /*#__PURE__*/React.createElement("option", {
    value: "custom"
  }, "Niestandardowy"))), /*#__PURE__*/React.createElement("div", {
    className: "h-6 w-px bg-gray-700 mx-2 hidden md:block"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "Data od:"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none",
    value: filters.dateFrom,
    onChange: e => handleChange('dateFrom', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "do:"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none",
    value: filters.dateTo,
    onChange: e => handleChange('dateTo', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "h-6 w-px bg-gray-700 mx-2 hidden md:block"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "Firma/NIP:"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "Wyszukaj...",
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none w-32 md:w-40",
    value: filters.client,
    onChange: e => handleChange('client', e.target.value)
  })), showProductFilter && /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "Produkt:"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "SKU/Nazwa...",
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none w-32 md:w-40",
    value: filters.product || '',
    onChange: e => handleChange('product', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm"
  }, "\u0179r\xF3d\u0142o:"), /*#__PURE__*/React.createElement("select", {
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 outline-none",
    value: filters.source,
    onChange: e => handleChange('source', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Wszystkie"), sources.map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s)))), /*#__PURE__*/React.createElement("button", {
    onClick: handleReset,
    className: "text-xs text-red-400 hover:text-red-300 ml-auto px-2"
  }, "Resetuj"));
}
function FileBadge({
  type,
  orderId,
  exists,
  number
}) {
  const [opening, setOpening] = useState(false);
  if (!exists) return /*#__PURE__*/React.createElement("span", {
    className: "text-gray-600 text-xs px-2 py-1 flex items-center gap-1 opacity-50 cursor-not-allowed"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-gray-600"
  }), "Brak");
  const color = type === 'invoice' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30';
  const Icon = type === 'invoice' ? IconFileText : IconReceipt;
  const label = type === 'invoice' ? 'FV' : 'PAR';
  const handleOpen = async e => {
    e.stopPropagation();
    if (opening) return;
    setOpening(true);
    const win = window.open('about:blank', '_blank');
    try {
      const res = await fetch(`/api/files/${orderId}/${type}`);
      if (!res.ok) {
        let detail = 'Nie udało się pobrać pliku PDF';
        try {
          const errJson = await res.json();
          if (errJson.detail) detail = errJson.detail;
        } catch (_) {}
        if (win) win.close();
        alert(detail);
        return;
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      if (win) {
        win.location.href = blobUrl;
      } else {
        window.open(blobUrl, '_blank');
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (err) {
      if (win) win.close();
      alert('Błąd połączenia podczas pobierania pliku PDF');
    } finally {
      setOpening(false);
    }
  };
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleOpen,
    disabled: opening,
    className: `flex items-center gap-2 px-2 py-1 rounded border transition-colors ${color} text-xs font-medium disabled:opacity-60`
  }, /*#__PURE__*/React.createElement(Icon, null), opening ? 'Ładowanie...' : `${label} ${number || ''}`.trim());
}
function OrderRow({
  order
}) {
  const [expanded, setExpanded] = useState(false);
  const dateObj = new Date(order.date);
  const dateStr = dateObj.toLocaleDateString('pl-PL');
  const timeStr = dateObj.toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("tr", {
    className: `border-b border-gray-700/50 hover:bg-gray-800/50 transition-colors cursor-pointer text-sm ${expanded ? 'bg-blue-900/10' : ''}`,
    onClick: () => setExpanded(!expanded)
  }, /*#__PURE__*/React.createElement("td", {
    className: "p-3 font-mono text-blue-400 font-medium"
  }, /*#__PURE__*/React.createElement("div", null, order.id), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-500"
  }, order.source)), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-gray-300"
  }, /*#__PURE__*/React.createElement("div", null, dateStr), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-500"
  }, timeStr)), /*#__PURE__*/React.createElement("td", {
    className: "p-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-semibold text-gray-200"
  }, order.client_name), (order.email || order.phone) && /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-400 mt-1"
  }, order.email && /*#__PURE__*/React.createElement("div", {
    className: "truncate max-w-[180px]",
    title: order.email
  }, order.email), order.phone && /*#__PURE__*/React.createElement("div", null, order.phone.toString().replace('.0', '')))), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-gray-300 text-xs"
  }, order.shipping_method ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "font-medium text-gray-300"
  }, order.shipping_method), /*#__PURE__*/React.createElement("div", {
    className: "text-gray-500"
  }, "Koszt: ", order.shipping_cost?.toFixed(2))) : /*#__PURE__*/React.createElement("span", {
    className: "text-gray-600"
  }, "-")), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-right font-medium text-emerald-400"
  }, order.total?.toFixed(2), " ", order.currency), /*#__PURE__*/React.createElement("td", {
    className: "p-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-1.5 items-start"
  }, order.invoice_number ? /*#__PURE__*/React.createElement(FileBadge, {
    type: "invoice",
    orderId: order.id,
    exists: true,
    number: order.invoice_number
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded"
  }, "FV (Brak)"), order.receipt_number ? /*#__PURE__*/React.createElement(FileBadge, {
    type: "receipt",
    orderId: order.id,
    exists: true,
    number: order.receipt_number
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded"
  }, "PAR (Brak)"))), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-gray-500 w-8"
  }, expanded ? /*#__PURE__*/React.createElement(IconChevronUp, {
    className: "w-4 h-4"
  }) : /*#__PURE__*/React.createElement(IconChevronDown, {
    className: "w-4 h-4"
  }))), expanded && /*#__PURE__*/React.createElement("tr", {
    className: "bg-gray-800/40 border-b border-gray-700/50"
  }, /*#__PURE__*/React.createElement("td", {
    colSpan: "7",
    className: "p-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 gap-6 text-sm animate-in fade-in duration-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 p-4 rounded-lg border border-gray-700/50 h-full"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-blue-400 font-semibold mb-3 uppercase text-xs tracking-wider flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(IconReceipt, null), " Dostawa i P\u0142atno\u015B\u0107"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 text-gray-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between border-b border-gray-800 pb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-500"
  }, "Metoda:"), /*#__PURE__*/React.createElement("span", {
    className: "font-medium text-right"
  }, order.shipping_method || '-')), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between border-b border-gray-800 pb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-500"
  }, "Koszt wysy\u0142ki:"), /*#__PURE__*/React.createElement("span", null, order.shipping_cost?.toFixed(2), " ", order.currency)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between border-b border-gray-800 pb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-500"
  }, "Razem do zap\u0142aty:"), /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-400 font-bold"
  }, order.total?.toFixed(2), " ", order.currency)), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 text-xs text-gray-500"
  }, "\u0179r\xF3d\u0142o: ", order.source))), /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 p-4 rounded-lg border border-gray-700/50 h-full"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-blue-400 font-semibold mb-3 uppercase text-xs tracking-wider flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(IconSearch, null), " Dane Klienta"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1 text-gray-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-medium text-white text-lg"
  }, order.client_name), order.nip && /*#__PURE__*/React.createElement("div", {
    className: "text-emerald-400 font-mono text-xs bg-emerald-900/20 px-1 rounded w-max"
  }, "NIP: ", order.nip), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 text-gray-400"
  }, order.address), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 flex flex-col gap-1 text-xs"
  }, order.email && /*#__PURE__*/React.createElement("a", {
    href: `mailto:${order.email}`,
    className: "text-blue-400 hover:underline truncate"
  }, order.email), order.phone && /*#__PURE__*/React.createElement("a", {
    href: `tel:${order.phone}`,
    className: "text-blue-400 hover:underline"
  }, order.phone.toString().replace('.0', ''))))), /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 p-4 rounded-lg border border-gray-700/50 md:col-span-1 h-full"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-blue-400 font-semibold mb-3 uppercase text-xs tracking-wider flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(IconList, null), " Pozycje Zam\xF3wienia"), /*#__PURE__*/React.createElement("div", {
    className: "max-h-[200px] overflow-y-auto pr-2 custom-scrollbar"
  }, order.items && order.items.length > 0 ? /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2"
  }, order.items.map((item, idx) => /*#__PURE__*/React.createElement("li", {
    key: idx,
    className: "flex justify-between items-start border-b border-gray-800 pb-2 last:border-0"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-gray-200 text-sm"
  }, item.name), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-500 font-mono"
  }, item.sku)), /*#__PURE__*/React.createElement("div", {
    className: "text-right ml-3 whitespace-nowrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-emerald-400 font-medium"
  }, item.quantity, " szt."), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-500"
  }, item.price?.toFixed(2)))))) : /*#__PURE__*/React.createElement(OrderDetails, {
    orderId: order.id
  })))))));
}
function OrderDetails({
  orderId
}) {
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/order/${orderId}`, {
      signal: controller.signal
    }).then(res => res.json()).then(data => {
      setItems(data.items || []);
      setLoading(false);
    }).catch(err => {
      if (err.name !== 'AbortError') setLoading(false);
    });
    return () => controller.abort();
  }, [orderId]);
  if (loading) return /*#__PURE__*/React.createElement("div", {
    className: "text-gray-500"
  }, "\u0141adowanie produkt\xF3w...");
  if (!items || items.length === 0) return /*#__PURE__*/React.createElement("div", {
    className: "text-gray-500"
  }, "Brak produkt\xF3w");
  return /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2"
  }, items.map((item, idx) => /*#__PURE__*/React.createElement("li", {
    key: idx,
    className: "flex justify-between items-start border-l-2 border-gray-700 pl-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-200"
  }, item.name), /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 whitespace-nowrap ml-4"
  }, item.quantity, " x ", /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-400"
  }, item.price?.toFixed(2))))));
}
function Dashboard({
  onLogout
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('list');
  const [sources, setSources] = useState([]);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    source: '',
    client: '',
    product: ''
  });
  const isFirstLoadRef = useRef(true);
  const prevTextRef = useRef({
    searchTerm: '',
    client: '',
    product: ''
  });

  // Fetch sources once on dashboard mount
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/sources', {
      signal: controller.signal
    }).then(r => r.json()).then(setSources).catch(err => {
      if (err.name !== 'AbortError') console.error(err);
    });
    return () => controller.abort();
  }, []);

  // Fetch orders immediately on initial load / pagination / select / date; debounce only text inputs
  useEffect(() => {
    const controller = new AbortController();
    const textChanged = prevTextRef.current.searchTerm !== searchTerm || prevTextRef.current.client !== filters.client || prevTextRef.current.product !== (filters.product || '');
    prevTextRef.current = {
      searchTerm,
      client: filters.client,
      product: filters.product || ''
    };
    const delay = isFirstLoadRef.current || !textChanged ? 0 : 300;
    isFirstLoadRef.current = false;
    const runFetch = () => {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit,
        q: searchTerm,
        date_from: filters.dateFrom,
        date_to: filters.dateTo,
        source: filters.source,
        client: filters.client,
        product: filters.product || ''
      });
      for (const [key, value] of [...params.entries()]) {
        if (!value || value === 'undefined') params.delete(key);
      }
      fetch(`/api/search?${params.toString()}`, {
        signal: controller.signal
      }).then(res => res.json()).then(data => {
        setOrders(data.data || []);
        setTotal(data.total || 0);
        setLoading(false);
      }).catch(err => {
        if (err.name !== 'AbortError') {
          console.error(err);
          setLoading(false);
        }
      });
    };
    if (delay === 0) {
      runFetch();
      return () => controller.abort();
    }
    const timer = setTimeout(runFetch, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, page, limit, filters]);
  const maxPages = Math.max(1, Math.ceil(total / limit));
  return /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto p-6 h-screen flex flex-col"
  }, /*#__PURE__*/React.createElement("header", {
    className: "flex items-center gap-6 mb-8 bg-gray-900/40 p-4 rounded-2xl border border-gray-800/50 backdrop-blur-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-blue-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
  }), /*#__PURE__*/React.createElement("img", {
    src: "/logo.png",
    alt: "Logo",
    className: "h-16 w-auto relative z-10",
    style: {
      filter: 'invert(1)',
      mixBlendMode: 'screen'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400"
  }, "Archiwum Sprzeda\u017Cy"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-500 mt-1 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-emerald-500"
  }), "Baza zam\xF3wie\u0144")), /*#__PURE__*/React.createElement("div", {
    className: "flex bg-gray-800 p-1 rounded-lg"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setTab('list'),
    className: `flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'list' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`
  }, /*#__PURE__*/React.createElement(IconList, null), " Lista"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setTab('stats'),
    className: `flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'stats' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`
  }, /*#__PURE__*/React.createElement(IconBarChart, null), " Statystyki")), /*#__PURE__*/React.createElement("button", {
    onClick: onLogout,
    className: "ml-4 text-xs text-red-400 hover:text-red-300 px-3 py-1.5 border border-red-900/30 rounded-lg hover:bg-red-900/20 transition-colors"
  }, "Wyloguj")), tab === 'list' && /*#__PURE__*/React.createElement("div", {
    className: "flex-1 flex flex-col min-h-0 bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 border-b border-gray-800 bg-gray-900/80"
  }, /*#__PURE__*/React.createElement(FilterBar, {
    sources: sources,
    onFilterChange: f => {
      setFilters(f);
      setPage(1);
    },
    showProductFilter: true
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1 max-w-md"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "Szukaj (Nazwisko, NIP, Email, Nr...)",
    className: "w-full bg-gray-800 border border-gray-700 text-white pl-10 pr-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-500",
    value: searchTerm,
    onChange: e => {
      setSearchTerm(e.target.value);
      setPage(1);
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute left-3 top-3 text-gray-500"
  }, /*#__PURE__*/React.createElement(IconSearch, null))), /*#__PURE__*/React.createElement("div", {
    className: "text-sm text-gray-500 ml-auto"
  }, "Znaleziono: ", /*#__PURE__*/React.createElement("span", {
    className: "text-white font-mono"
  }, total)))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-auto"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-left border-collapse"
  }, /*#__PURE__*/React.createElement("thead", {
    className: "bg-gray-800/80 sticky top-0 backdrop-blur-md z-10 text-xs uppercase tracking-wider text-gray-400 font-semibold"
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "p-3 w-32 border-b border-gray-700"
  }, "Nr / \u0179r\xF3d\u0142o"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 w-32 border-b border-gray-700"
  }, "Data"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 border-b border-gray-700"
  }, "Klient"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 w-40 border-b border-gray-700"
  }, "Wysy\u0142ka"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-right w-28 border-b border-gray-700"
  }, "Kwota"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 w-32 border-b border-gray-700 text-center"
  }, "Dokumenty"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 w-8 border-b border-gray-700"
  }))), /*#__PURE__*/React.createElement("tbody", null, loading ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "7",
    className: "p-12 text-center text-gray-500"
  }, /*#__PURE__*/React.createElement("div", {
    className: "animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"
  }), "Szukam danych...")) : orders.map(order => /*#__PURE__*/React.createElement(OrderRow, {
    key: order.id,
    order: order
  })), !loading && orders.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "7",
    className: "p-12 text-center text-gray-500"
  }, "Brak wynik\xF3w"))))), /*#__PURE__*/React.createElement("div", {
    className: "p-4 border-t border-gray-800 bg-gray-900/80 flex flex-wrap justify-between items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-sm text-gray-400"
  }, /*#__PURE__*/React.createElement("span", null, "Wierszy na stron\u0119:"), /*#__PURE__*/React.createElement("select", {
    value: limit,
    onChange: e => {
      setLimit(Number(e.target.value));
      setPage(1);
    },
    className: "bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 outline-none"
  }, [25, 50, 100, 200].map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, l)))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("button", {
    disabled: page <= 1,
    onClick: () => setPage(p => p - 1),
    className: "px-4 py-2 rounded bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
  }, "Poprzednia"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-sm text-gray-400"
  }, /*#__PURE__*/React.createElement("span", null, "Strona"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    max: maxPages,
    value: page,
    onChange: e => {
      let val = parseInt(e.target.value);
      if (isNaN(val)) val = 1;
      if (val < 1) val = 1;
      if (val > maxPages) val = maxPages;
      setPage(val);
    },
    className: "w-16 bg-gray-800 border border-gray-600 text-white text-center rounded px-1 py-1 focus:ring-1 focus:ring-blue-500 outline-none"
  }), /*#__PURE__*/React.createElement("span", null, "z ", /*#__PURE__*/React.createElement("span", {
    className: "text-white font-mono"
  }, Math.ceil(total / limit)))), /*#__PURE__*/React.createElement("button", {
    disabled: page >= maxPages,
    onClick: () => setPage(p => p + 1),
    className: "px-4 py-2 rounded bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
  }, "Nast\u0119pna")))), tab === 'stats' && /*#__PURE__*/React.createElement(StatsView, {
    sources: sources
  }));
}
function StatsView({
  sources
}) {
  const [salesData, setSalesData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    source: '',
    client: '',
    product: ''
  });
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  const [sortBy, setSortBy] = useState('qty');
  const [loadingStats, setLoadingStats] = useState(true);
  const [rechartsLib, setRechartsLib] = useState(() => window.Recharts || null);
  const isFirstStatsRef = useRef(true);
  const prevStatsTextRef = useRef({
    client: '',
    product: ''
  });
  useEffect(() => {
    if (!rechartsLib) {
      loadRecharts().then(lib => setRechartsLib(lib)).catch(console.error);
    }
  }, []);

  // Debounce text inputs (client, product) by 300ms; apply date/source/initial immediately
  useEffect(() => {
    const textChanged = prevStatsTextRef.current.client !== filters.client || prevStatsTextRef.current.product !== filters.product;
    prevStatsTextRef.current = {
      client: filters.client,
      product: filters.product
    };
    if (isFirstStatsRef.current || !textChanged) {
      isFirstStatsRef.current = false;
      setDebouncedFilters(filters);
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  // Fetch sales & summary when debouncedFilters change
  useEffect(() => {
    const controller = new AbortController();
    setLoadingStats(true);
    const params = new URLSearchParams({
      date_from: debouncedFilters.dateFrom,
      date_to: debouncedFilters.dateTo,
      source: debouncedFilters.source,
      client: debouncedFilters.client,
      product: debouncedFilters.product || ''
    });
    for (const [key, value] of [...params.entries()]) {
      if (!value) params.delete(key);
    }
    const qs = params.toString();
    Promise.all([fetch(`/api/stats/sales?${qs}`, {
      signal: controller.signal
    }).then(res => res.json()), fetch(`/api/stats/summary?${qs}`, {
      signal: controller.signal
    }).then(res => res.json())]).then(([sales, summaryRes]) => {
      setSalesData((sales || []).map(d => ({
        name: d.month,
        Sprzedaż: d.total_sales,
        Ilość: d.quantity
      })));
      setSummary(summaryRes);
      setLoadingStats(false);
    }).catch(err => {
      if (err.name !== 'AbortError') {
        console.error(err);
        setLoadingStats(false);
      }
    });
    return () => controller.abort();
  }, [debouncedFilters]);

  // Fetch top products when debouncedFilters or sortBy change
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      date_from: debouncedFilters.dateFrom,
      date_to: debouncedFilters.dateTo,
      source: debouncedFilters.source,
      client: debouncedFilters.client,
      product: debouncedFilters.product || '',
      sort_by: sortBy
    });
    for (const [key, value] of [...params.entries()]) {
      if (!value) params.delete(key);
    }
    fetch(`/api/stats/products?${params.toString()}`, {
      signal: controller.signal
    }).then(res => res.json()).then(data => setProductData(data || [])).catch(err => {
      if (err.name !== 'AbortError') console.error(err);
    });
    return () => controller.abort();
  }, [debouncedFilters, sortBy]);
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-auto flex flex-col gap-6 animate-in fade-in duration-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-semibold text-gray-200 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(IconBarChart, null), " Filtrowanie Statystyk"), loadingStats && /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-blue-400 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-blue-400"
  }), "Od\u015Bwie\u017Canie...")), /*#__PURE__*/React.createElement(FilterBar, {
    sources: sources,
    onFilterChange: setFilters,
    showProductFilter: true
  })), summary && /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm flex flex-col items-center justify-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2"
  }, "Sprzeda\u017C Produkt\xF3w"), /*#__PURE__*/React.createElement("span", {
    className: "text-3xl font-bold text-emerald-400"
  }, summary.revenue?.toFixed(2), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-lg text-emerald-600"
  }, "PLN"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm flex flex-col items-center justify-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2"
  }, "Sprzedane Sztuki"), /*#__PURE__*/React.createElement("span", {
    className: "text-3xl font-bold text-blue-400"
  }, summary.quantity, " ", /*#__PURE__*/React.createElement("span", {
    className: "text-lg text-blue-600"
  }, "szt."))), /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm flex flex-col items-center justify-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2"
  }, "Koszty Wysy\u0142ki (GLS/Inne)"), /*#__PURE__*/React.createElement("span", {
    className: "text-3xl font-bold text-orange-400"
  }, summary.shipping_cost?.toFixed(2), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-lg text-orange-600"
  }, "PLN")))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-2 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm lg:col-span-2"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-semibold text-gray-200 mb-6"
  }, "Sprzeda\u017C w czasie (PLN)"), /*#__PURE__*/React.createElement("div", {
    className: "h-[300px]"
  }, rechartsLib ? /*#__PURE__*/React.createElement(rechartsLib.ResponsiveContainer, {
    width: "100%",
    height: "100%"
  }, /*#__PURE__*/React.createElement(rechartsLib.ComposedChart, {
    data: salesData
  }, /*#__PURE__*/React.createElement(rechartsLib.CartesianGrid, {
    strokeDasharray: "3 3",
    stroke: "#334155"
  }), /*#__PURE__*/React.createElement(rechartsLib.XAxis, {
    dataKey: "name",
    stroke: "#94a3b8"
  }), /*#__PURE__*/React.createElement(rechartsLib.YAxis, {
    yAxisId: "left",
    stroke: "#94a3b8"
  }), /*#__PURE__*/React.createElement(rechartsLib.YAxis, {
    yAxisId: "right",
    orientation: "right",
    stroke: "#10b981"
  }), /*#__PURE__*/React.createElement(rechartsLib.Tooltip, {
    formatter: (value, name) => {
      if (name === 'Sprzedaż') return [`${value.toFixed(2)} PLN`, name];
      if (name === 'Ilość') return [`${value} szt.`, name];
      return [value, name];
    },
    contentStyle: {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      color: '#e2e8f0'
    },
    cursor: {
      fill: '#334155',
      opacity: 0.4
    }
  }), /*#__PURE__*/React.createElement(rechartsLib.Legend, null), /*#__PURE__*/React.createElement(rechartsLib.Bar, {
    yAxisId: "left",
    dataKey: "Sprzeda\u017C",
    fill: "#3b82f6",
    radius: [4, 4, 0, 0]
  }), /*#__PURE__*/React.createElement(rechartsLib.Line, {
    yAxisId: "right",
    type: "monotone",
    dataKey: "Ilo\u015B\u0107",
    stroke: "#10b981",
    strokeWidth: 3,
    dot: {
      r: 4
    }
  }))) : /*#__PURE__*/React.createElement("div", {
    className: "h-full flex items-center justify-center text-gray-500 text-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"
  }), "\u0141adowanie wykresu...")))), /*#__PURE__*/React.createElement("div", {
    className: "bg-gray-900/50 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm lg:col-span-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-semibold text-gray-200"
  }, "Top 10 Produkt\xF3w"), /*#__PURE__*/React.createElement("div", {
    className: "flex bg-gray-800 rounded p-1"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSortBy('qty'),
    className: `px-3 py-1 text-xs rounded transition-colors ${sortBy === 'qty' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`
  }, "Wg Ilo\u015Bci"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSortBy('value'),
    className: `px-3 py-1 text-xs rounded transition-colors ${sortBy === 'value' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`
  }, "Wg Warto\u015Bci"))), /*#__PURE__*/React.createElement("div", {
    className: "overflow-x-auto"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-left"
  }, /*#__PURE__*/React.createElement("thead", {
    className: "bg-gray-800/50 text-xs uppercase text-gray-400"
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "p-3 rounded-l-lg"
  }, "Nazwa"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-right"
  }, "Ilo\u015B\u0107"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-right rounded-r-lg"
  }, "Przych\xF3d (est.)"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-gray-800"
  }, productData.map((prod, idx) => /*#__PURE__*/React.createElement("tr", {
    key: idx,
    className: "hover:bg-gray-800/30 transition-colors"
  }, /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-sm text-gray-300 font-medium"
  }, prod.name), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-right text-gray-400"
  }, prod.quantity, " szt."), /*#__PURE__*/React.createElement("td", {
    className: "p-3 text-right text-emerald-400 font-mono"
  }, prod.revenue?.toFixed(2), " PLN"))))))));
}
function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('app_password') || '');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (token) {
      fetch('/api/auth/check').then(res => {
        if (res.ok) setLoggedIn(true);else {
          setLoggedIn(false);
          localStorage.removeItem('app_password');
        }
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);
  const handleLogin = e => {
    e.preventDefault();
    const pwd = e.target.password.value;
    localStorage.setItem('app_password', pwd);
    setToken(pwd);
    setLoading(true);
  };
  if (loading) return /*#__PURE__*/React.createElement("div", {
    className: "h-screen w-screen flex items-center justify-center bg-gray-900"
  }, /*#__PURE__*/React.createElement("div", {
    className: "animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"
  }));
  if (!loggedIn) {
    return /*#__PURE__*/React.createElement("div", {
      className: "h-screen w-screen flex flex-col items-center justify-center bg-gray-900 px-4"
    }, /*#__PURE__*/React.createElement("form", {
      onSubmit: handleLogin,
      className: "bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 w-full max-w-sm flex flex-col items-center"
    }, /*#__PURE__*/React.createElement("img", {
      src: "/logo.png",
      alt: "Logo",
      className: "h-16 mb-6",
      style: {
        filter: 'invert(1)',
        mixBlendMode: 'screen'
      }
    }), /*#__PURE__*/React.createElement("h2", {
      className: "text-xl text-white font-bold mb-6"
    }, "Logowanie do Archiwum"), /*#__PURE__*/React.createElement("input", {
      type: "password",
      name: "password",
      placeholder: "Has\u0142o dost\u0119powe",
      className: "w-full bg-gray-900 border border-gray-700 text-white px-4 py-2.5 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all",
      required: true
    }), /*#__PURE__*/React.createElement("button", {
      type: "submit",
      className: "w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition-colors"
    }, "Uzyskaj Dost\u0119p")), /*#__PURE__*/React.createElement("div", {
      className: "mt-8 text-xs text-gray-600 text-center"
    }, "Archiwum Sprzeda\u017Cy jest chronione has\u0142em.", /*#__PURE__*/React.createElement("br", null), "System weryfikuje logowanie za pomoc\u0105 kryptograficznego tokenu HTTPBearer."));
  }
  return /*#__PURE__*/React.createElement(Dashboard, {
    onLogout: () => {
      setLoggedIn(false);
      setToken('');
      localStorage.removeItem('app_password');
    }
  });
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(/*#__PURE__*/React.createElement(App, null));
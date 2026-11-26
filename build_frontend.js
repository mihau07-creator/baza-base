const fs = require('fs');
const path = require('path');
const Babel = require('./backend/static/libs/babel.js');

const inputPath = path.join(__dirname, 'backend', 'static', 'app.jsx');
const outputPath = path.join(__dirname, 'backend', 'static', 'app.compiled.js');

const source = fs.readFileSync(inputPath, 'utf8');
const result = Babel.transform(source, {
    presets: ['react'],
    compact: false,
});

fs.writeFileSync(outputPath, result.code, 'utf8');
console.log(`Compiled ${inputPath} -> ${outputPath} (${result.code.length} bytes)`);

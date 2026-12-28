// Puts a newly trained model into the app.
// Usage: node tools/update-model.js <folder with model.json, reference.json and results.json from the notebook>
// Nothing is written unless the app's own code gives the notebook's answers on the saved cases.
const fs = require('fs'), path = require('path'), C = require('../docs/core.js');
const from = process.argv[2], root = process.env.APP_ROOT || path.join(__dirname, '..');
if (!from) { console.error('Usage: node tools/update-model.js <notebook output folder>'); process.exit(1); }
// The notebook writes NaN when a small group has only one outcome; JSON needs null.
const read = f => JSON.parse(fs.readFileSync(path.join(from, f), 'utf8').replace(/: NaN\b/g, ': null'));
const model = read('model.json'), cases = read('reference.json'), results = read('results.json');
let gap = 0;
cases.forEach(c => C.predictVector(c.x, model).forEach((v, i) => { gap = Math.max(gap, Math.abs(v - c.p[i])); }));
if (!cases.length || !(gap < 1e-3)) { console.error(`Stopped: the app and the notebook differ by ${gap} on ${cases.length} cases. Nothing was changed.`); process.exit(1); }
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); };
put('model/model.json', JSON.stringify(model));
put('model/reference.json', JSON.stringify(cases));
put('docs/model.js', `window.MODEL=${JSON.stringify(model)};`);
put('docs/results.js', `window.RESULTS=${JSON.stringify({ policy: results.policy })};`);
console.log(`Updated. Largest difference on ${cases.length} saved cases: ${gap.toFixed(6)}`);

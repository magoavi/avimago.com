// Checks the site's streak rule against the table in suprstrk's own spec (claude/streak-repair-spec.md).
const fs = require('fs');
const src = fs.readFileSync(require('path').join(__dirname, '..', 'assets', 'js', 'site.js'), 'utf8');
const start = src.indexOf('function walkStreak');
let depth = 0, end = -1;
for (let i = src.indexOf('{', start); i < src.length; i++) {
  if (src[i] === '{') depth++;
  else if (src[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
}
const walkStreak = eval('(' + src.slice(start, end) + ')');
const rows = [
  ['', 0, null, 0], ['XXX', 0, null, 0], ['MMMMM', 5, null, 5], ['XM', 1, null, 1], ['MX', 1, 0, 1],
  ['MMMMMX', 5, 0, 5], ['MMMMMXMM', 7, 2, 7], ['MMMMMXMMMMM', 10, 5, 10], ['MMMMMXMMMMMM', 11, null, 11],
  ['MMMMMXMMMMMMX', 11, 0, 11], ['MMMMMMXMMMMMMXMMMMMMX', 18, 0, 18], ['MMMMMMMMXMMMMMX', 5, 0, 13],
  ['MMMMMMMMXMX', 1, 0, 9], ['MMMMMMMMXX', 0, null, 8], ['MMMMMMMMXXM', 1, null, 8],
  ['MMMMMMMMXMMXMMMMMM', 8, null, 10], ['MXMMMM', 5, 4, 5], ['MXMMMMMM', 7, null, 7], ['MXMXMXM', 2, 1, 2]
];
let bad = 0;
for (const [days, count, hold, best] of rows) {
  const r = walkStreak([...days].map((c) => c === 'M'));
  const ok = r.count === count && r.hold === hold && r.best === best;
  if (!ok) { bad++; console.log('FAIL', days || '(none)', 'got', r.count, r.hold, r.best, 'want', count, hold, best); }
}
// Properties, for every sequence up to 14 days.
let checked = 0;
const brute = (v) => { // the rule, computed the slow way: longest run ending at the last day, starting on a met day, no two misses within 7 days
  let bestCount = 0;
  for (let s = 0; s < v.length; s++) {
    if (!v[s]) continue;
    let okRun = true, last = -99, count = 0;
    for (let i = s; i < v.length; i++) {
      if (v[i]) count++; else { if (i - last < 7) { okRun = false; break; } last = i; }
    }
    if (okRun) { bestCount = count; break; }
  }
  return bestCount;
};
for (let n = 0; n <= 14; n++) {
  for (let bits = 0; bits < (1 << n); bits++) {
    const v = Array.from({ length: n }, (_, i) => Boolean((bits >> i) & 1));
    const r = walkStreak(v);
    checked++;
    let plain = 0; for (let i = n - 1; i >= 0 && v[i]; i--) plain++;
    const fail = (why) => { bad++; if (bad < 12) console.log('PROP FAIL', why, v.map((b) => (b ? 'M' : 'X')).join(''), JSON.stringify({ ...r, kept: [...r.kept] })); };
    if (r.count !== brute(v)) fail('brute ' + brute(v));
    if (r.count < plain) fail('lower than consecutive');
    if (r.hold !== null && (r.hold < 0 || r.hold > 5 || r.count === 0)) fail('hold range');
    if (r.count > 0) {
      // the streak's own days: from start to the end, misses in it are exactly the kept ones
      const missesIn = []; let metIn = 0;
      for (let i = r.start; i < n; i++) { if (v[i]) metIn++; else missesIn.push(i); }
      if (metIn !== r.count) fail('start does not give count');
      if (missesIn.length !== r.kept.size || missesIn.some((i) => !r.kept.has(i))) fail('kept mismatch');
      if (!v[r.start]) fail('start on a miss');
    } else if (r.kept.size) fail('kept at zero');
  }
}
console.log(bad ? `${bad} failures` : `ok: ${rows.length} spec rows, ${checked} sequences`);
process.exit(bad ? 1 : 0);

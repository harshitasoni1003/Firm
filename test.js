// Run:  node test.js
const list = require('./data.js'), {search, core} = require('./search.js');
const has = (q, c) => search(list, q).some(x => x.c.number === c.number);
function check(label, items, query) {
  const ok = items.filter((c, i) => has(query(c, i), c)).length;
  console.log(`${label}: ${ok}/${items.length}`);
  if (ok < items.length) process.exitCode = 1;
}
// one mistake in the first word: a dropped, swapped or wrong letter
const typo = (c, i) => {
  const [w, ...rest] = core(c.name), p = 2;
  const bad = [w.slice(0,p) + w.slice(p+1), w.slice(0,p) + w[p+1] + w[p] + w.slice(p+2), w.slice(0,p) + 'x' + w.slice(p+1)][i % 3];
  return [bad, ...rest].join(' ');
};
check('Exact name', list, c => c.name);
check('Name with one typo', list, typo);
check('Old name', list.filter(c => c.oldName), c => c.oldName);
check('Company number', list, c => c.number.toLowerCase());
check('Number with one wrong digit', list, c => c.number.slice(0,-1) + ((+c.number.slice(-1) + 1) % 10));
const none = search(list, 'zzqxv holdings').length;
console.log('Nonsense query results:', none);
if (none) process.exitCode = 1;

const {makeParser} = require('./voice.js');
const distLib = require('./search.js').distance, parse = makeParser(list, distLib);
let bad = 0;
for (const [said, query, state = '', status = ''] of [
  ['चंडिका टेक्सटाइल्स','chandika textiles'], ['ब्लूपीक इंफ्रा','bluepeak infra'], ['मंथन लॉजिस्टिक्स','manthan logistics'],
  ['सह्याद्रिया हेल्थकेयर कंपनी खोजो','sahyadriya healthcare'], ['दिल्ली की सक्रिय कंपनियाँ दिखाओ','','Delhi','Active'],
  ['show active companies in Uttar Pradesh','','Uttar Pradesh','Active'], ['find Kaveriya Trading','kaveriya trading']]) {
  const r = parse(said);
  if (r.query !== query || r.state !== state || r.status !== status) { bad++; console.log('FAIL', said, r); }
}
console.log(`Voice sentences: ${7 - bad}/7`);
if (bad) process.exitCode = 1;

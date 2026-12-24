// Search logic only (no page code), so it can be tested with Node.
const SUFFIX = new Set(['private','pvt','limited','ltd','llp']);

const words = s => s.toLowerCase().replace(/&/g,' and ').replace(/[.']/g,'').split(/[^a-z0-9]+/).filter(Boolean);
const core = s => { const w = words(s), c = w.filter(x => !SUFFIX.has(x)); return c.length ? c : w; };

// Edit distance where swapping two neighbouring letters counts as one mistake.
function distance(a, b) {
  let prev2 = [], prev = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) cur[j] = Math.min(cur[j], prev2[j-2] + 1);
    }
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}

const allowed = n => n < 4 ? 0 : n < 8 ? 1 : 2;

// How well one typed word matches one name word, from 0 to 1.
function wordScore(q, w) {
  if (q === w) return 1;
  if (w.startsWith(q)) return 0.9;
  const max = allowed(q.length);
  if (!max) return 0;
  const d = distance(q, w);
  if (d <= max) return 0.85 - 0.12 * d;
  // misspelt and only partly typed, e.g. "chandka tex"
  if (q.length >= 5 && distance(q, w.slice(0, q.length)) <= 1) return 0.6;
  return 0;
}

// partial = true lets some typed words go unmatched (used for suggestions).
function nameScore(q, name, partial) {
  const n = core(name);
  let total = 0, hits = 0;
  for (const t of q) {
    const best = Math.max(...n.map(w => wordScore(t, w)));
    if (best) hits++; else if (!partial) { total = 0; hits = 0; break; }
    total += best;
  }
  let score = hits ? total / q.length : 0;
  // spacing mistakes: "blue peak" or "bluepeakinfra"
  const a = q.join(''), b = n.join('');
  if (a.length >= 5) {
    if (b.startsWith(a)) score = Math.max(score, 0.92);
    else if (distance(a, b) <= allowed(a.length)) score = Math.max(score, 0.7);
  }
  // prefer names with fewer extra words
  return score ? score + 0.05 * Math.min(1, q.length / n.length) : 0;
}

const isNumberQuery = s => /^[lu]?\d[a-z0-9]{3,}$/i.test(s.replace(/[\s\-\/]/g,''));

function searchNumber(list, query) {
  const q = query.replace(/[^a-z0-9]/gi,'').toUpperCase();
  let found = list.filter(c => c.number.includes(q))
    .map(c => ({c, score: c.number === q ? 2 : 1, why: c.number === q ? 'Exact number' : 'Part of number'}));
  if (!found.length && q.length >= 18)
    found = list.map(c => ({c, d: distance(q, c.number)})).filter(x => x.d <= 2)
      .map(x => ({c: x.c, score: 1 - x.d / 10, why: 'Close number, check the digits'}));
  return found.sort((a, b) => b.score - a.score);
}

function search(list, query, partial = false) {
  if (!query.trim()) return list.map(c => ({c, score: 0, why: ''})).sort((a, b) => a.c.name.localeCompare(b.c.name));
  if (isNumberQuery(query)) return searchNumber(list, query);
  const q = core(query);
  if (!q.length) return [];
  const found = [];
  for (const c of list) {
    const now = nameScore(q, c.name, partial);
    const old = c.oldName ? nameScore(q, c.oldName, partial) * 0.97 : 0;
    const score = Math.max(now, old);
    if (score < (partial ? 0.3 : 0.55)) continue;
    const why = old > now ? 'Matched old name' : score < 0.85 ? 'Close spelling' : '';
    found.push({c, score, why});
  }
  return found.sort((a, b) => b.score - a.score || (a.c.status !== 'Active') - (b.c.status !== 'Active') || a.c.name.localeCompare(b.c.name));
}

if (typeof module !== 'undefined') module.exports = {search, core, distance};

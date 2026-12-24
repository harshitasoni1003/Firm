const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const key = s => core(s).join(' ');
const sameName = {};
COMPANIES.forEach(c => sameName[key(c.name)] = (sameName[key(c.name)] || 0) + 1);
const parse = makeParser(COMPANIES, distance);
const STATES = [...new Set(COMPANIES.map(c => c.state))].sort();
const STATUSES = ['Active','Amalgamated','Strike Off','Under Liquidation'];
let shown = 20, status = '', lang = 'en', total = 0;
try { lang = localStorage.getItem('lang') === 'hi' ? 'hi' : 'en'; } catch {}

const t = () => TEXT[lang];
const stateName = s => lang === 'hi' && STATE_HI[s] || s;
const cls = s => s.split(' ')[0].toLowerCase();
const date = s => new Date(s + 'T00:00:00').toLocaleDateString(lang + '-IN', {day:'numeric', month:'short', year:'numeric'});
const money = n => n >= 1e7 ? `₹${+(n/1e7).toFixed(2)} ${t().crore}` : `₹${+(n/1e5).toFixed(2)} ${t().lakh}`;

function row({c, why}) {
  const n = sameName[key(c.name)], hue = [...c.name].reduce((a, x) => a + x.charCodeAt(0), 0) % 360;
  return `<li class="${cls(c.status)}">
    <span class="avatar" style="--h:${hue}" aria-hidden="true">${esc(c.name[0])}</span>
    <div><h2 lang="en">${esc(c.name)}</h2>
    ${c.oldName ? `<p>${t().old}: ${esc(c.oldName)}</p>` : ''}</div>
    <span class="badge">${t().status[c.status]}</span>
    <dl>${[[t().num, c.number], [t().state, stateName(c.state)], [t().inc, date(c.incorporated)], [t().cap, money(c.capital)]]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${why ? `<p class="note">✨ ${t().why[why]}</p>` : ''}
    ${n > 1 ? `<p class="note">${t().shared(n)}</p>` : ''}</li>`;
}

function render() {
  const raw = $('q').value, state = $('state').value;
  const q = /[\u0900-\u097f]/.test(raw) ? parse(raw).query : raw;
  const all = search(COMPANIES, q);
  const inState = all.filter(x => !state || x.c.state === state);
  const hits = inState.filter(x => !status || x.c.status === status);
  total = hits.length;
  $('chips').innerHTML = ['', ...STATUSES].map(s => `<button class="chip ${s ? cls(s) : 'any'}" data-status="${s}" aria-pressed="${s === status}">${s ? t().status[s] : t().any} <b>${inState.filter(x => !s || x.c.status === s).length}</b></button>`).join('');
  $('clear').hidden = !raw && !state && !status;
  $('count').textContent = total ? t().count(total) : '';
  $('results').innerHTML = hits.slice(0, shown).map(row).join('');
  $('more').hidden = total <= shown;
  $('empty').hidden = total > 0;
  if (total) return;
  const near = all.length || isNumberQuery(q) ? [] : [...new Set(search(COMPANIES, q, true).map(x => x.c.name))].slice(0, 4);
  $('empty').innerHTML = `<p class="big" aria-hidden="true">🔍</p><h2>${t().none}</h2>` + (all.length
    ? `<p>${t().hidden(all.length)}</p><button data-action="filters">${t().remove}</button>`
    : `${near.length ? `<p>${t().did}</p><p>${near.map(n => `<button data-name="${esc(n)}">${esc(n)}</button>`).join(' ')}</p>` : ''}<p>${t().tips}</p>`);
}

function setLang(next) {
  lang = next;
  try { localStorage.setItem('lang', lang); } catch {}
  document.documentElement.lang = lang;
  document.title = t().title;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t()[el.dataset.t]);
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('q').placeholder = t().ph;
  const keep = $('state').value;
  $('state').replaceChildren(new Option(t().all, ''), ...STATES.map(s => new Option(stateName(s), s)));
  $('state').value = keep;
  $('say').textContent = '';
  render();
}

const reset = () => { shown = 20; render(); };
const clearAll = () => { $('q').value = $('state').value = status = ''; $('say').textContent = ''; reset(); };

// Voice assistant: listen, act on the sentence, then answer aloud.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let listening = null;
function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang + '-IN';
  speechSynthesis.speak(u);
}
function handle(text) {
  const p = parse(text);
  if (p.clear) return clearAll();
  $('q').value = p.query; $('state').value = p.state; status = p.status;
  reset();
  $('say').textContent = `${t().heard} “${text}” · ${t().said(total)}`;
  speak(t().said(total));
}
function micOff() { listening = null; $('mic').classList.remove('on'); $('mic').setAttribute('aria-label', t().mic); }
$('mic').addEventListener('click', () => {
  if (!Recognition) { $('say').textContent = t().nomic; return; }
  if (listening) return listening.abort();
  window.speechSynthesis?.cancel();
  const r = listening = new Recognition();
  r.lang = lang + '-IN';
  r.onresult = e => handle(e.results[0][0].transcript);
  r.onerror = e => { if (e.error !== 'aborted') $('say').textContent = /not-allowed/.test(e.error) ? t().denied : t().miss; };
  r.onend = () => { if ($('say').textContent === t().listen) $('say').textContent = ''; micOff(); };
  $('say').textContent = t().listen;
  $('mic').classList.add('on');
  $('mic').setAttribute('aria-label', t().stop);
  r.start();
});

$('q').addEventListener('input', reset);
$('state').addEventListener('change', reset);
$('clear').addEventListener('click', clearAll);
$('more').addEventListener('click', () => { shown += 20; render(); });
$('lucky').addEventListener('click', () => { clearAll(); $('q').value = COMPANIES[Math.floor(Math.random() * COMPANIES.length)].number; reset(); });
$('chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { status = b.dataset.status; reset(); } });
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
$('empty').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.action) $('state').value = status = '';
  else $('q').value = b.dataset.name;
  reset();
});
setLang(lang);

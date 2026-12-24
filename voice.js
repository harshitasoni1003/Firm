// Turns a spoken (or typed) English/Hindi sentence into {query, state, status, clear}.
const STATE_HI = {'Delhi':'दिल्ली','Gujarat':'गुजरात','Karnataka':'कर्नाटक','Kerala':'केरल','Maharashtra':'महाराष्ट्र','Rajasthan':'राजस्थान','Tamil Nadu':'तमिलनाडु','Telangana':'तेलंगाना','Uttar Pradesh':'उत्तर प्रदेश','West Bengal':'पश्चिम बंगाल','Madhya Pradesh':'मध्य प्रदेश','Haryana':'हरियाणा','Punjab':'पंजाब'};
const STATUS_WORDS = {'Under Liquidation':['under liquidation','liquidation','परिसमापन','लिक्विडेशन'],'Strike Off':['strike off','struck off','स्ट्राइक ऑफ','बंद'],'Amalgamated':['amalgamated','merged','विलय','विलीन'],'Active':['active','सक्रिय','एक्टिव','चालू']};
const FILLER = 'show find search open for me all the in of from with company companies please dikhao khojo दिखाओ दिखाइए दिखाएं खोजो खोजें खोजिए ढूंढो ढूंढें में मे की का के को वाली वाले सभी सब सारी मुझे कंपनी कंपनियां कंपनियों प्राइवेट लिमिटेड है हैं'.split(' ');

const CONS = {क:'k',ख:'k',ग:'g',घ:'g',च:'k',छ:'k',ज:'j',झ:'j',ट:'t',ठ:'t',ड:'d',ढ:'d',ण:'n',त:'t',थ:'t',द:'d',ध:'d',न:'n',प:'p',फ:'f',ब:'b',भ:'b',म:'m',य:'',र:'r',ल:'l',व:'v',श:'s',ष:'s',स:'s',ह:'h','ं':'n'};
const tidy = s => s.normalize('NFD').replace(/\u093c/g,'').replace(/ँ/g,'ं').replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966).toLowerCase();

// Consonant "sound key", so ब्लूपीक and Bluepeak compare equal.
function soundKey(w) {
  if (/[\u0900-\u097f]/.test(w)) return (/^[अ-औ]/.test(w) ? 'a' : '') + [...w].map(c => CONS[c] || '').join('');
  const s = w.replace(/ph/g,'f').replace(/ch/g,'k').replace(/c(?=[eiy])/g,'s').replace(/g(?=i)/g,'j').replace(/[cq]/g,'k').replace(/x/g,'ks').replace(/z/g,'j').replace(/w/g,'v').replace(/([kgtdbs])h/g,'$1');
  return ((/^[aeiou]/.test(s) ? 'a' : '') + s.replace(/[aeiouy]/g,'')).replace(/(.)\1/g,'$1');
}

function makeParser(companies, distance) {
  const vocab = [...new Set(companies.flatMap(c => (c.name + ' ' + c.oldName).toLowerCase().match(/[a-z]+/g)))]
    .filter(w => !['private','pvt','limited','ltd'].includes(w)).map(w => [w, soundKey(w)]);
  const toEnglish = w => {
    if (!/[\u0900-\u097f]/.test(w)) return w;
    const k = soundKey(w);
    const best = vocab.map(([v, vk]) => [v, distance(k, vk)]).sort((a, b) => a[1] - b[1])[0];
    return best[1] === 0 || (best[1] === 1 && k.length >= 3) ? best[0] : w;
  };
  const states = [...new Set(companies.map(c => c.state))];
  return text => {
    let s = ` ${tidy(text).replace(/[,?!।]|\.(?!\w)/g,' ').replace(/\s+/g,' ')} `;
    const out = {query:'', state:'', status:'', clear:false};
    if (/^ (clear|reset|साफ|साफ करो|हटाओ|रीसेट)( search| करें)? $/.test(s)) return {...out, clear:true};
    const take = phrase => { const p = ` ${tidy(phrase)} `; if (!s.includes(p)) return false; s = s.replace(p, ' '); return true; };
    out.state = states.find(v => take(v) || (STATE_HI[v] && take(STATE_HI[v]))) || '';
    out.status = Object.keys(STATUS_WORDS).find(k => STATUS_WORDS[k].some(take)) || '';
    const rest = s.split(' ').filter(w => w && !FILLER.map(tidy).includes(w));
    const joined = rest.join('');
    out.query = /^[lu]?\d{4,}[a-z0-9]*$/.test(joined) ? joined : rest.map(toEnglish).join(' ');
    return out;
  };
}
if (typeof module !== 'undefined') module.exports = {makeParser, STATE_HI};

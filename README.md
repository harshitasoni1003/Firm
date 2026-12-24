# Company search

Search 600 made-up companies by name, old name or company number, with spelling mistakes allowed.

## Run
Open `index.html` in any modern browser. No server or installation is needed.
`company-search.html` is the same app in a single file.

## Files
- `index.html`, `style.css`, `app.js`: the page
- `search.js`: matching and ranking
- `companies.csv` → `data.js`: run `python3 build.py` after changing the data
- `test.js`: run `node test.js`

## How search works
1. Case, punctuation and "Private / Pvt / Limited / Ltd" are ignored.
2. Every typed word must match a word in the name: exactly, as a beginning, or with a small mistake
   (none for words under 4 letters, 1 for 4–7 letters, 2 for longer ones).
3. Missing or extra spaces are handled ("blue peak" finds "Bluepeak").
4. Old names are searched too, and labelled.
5. Numbers: full or partial; a full number with up to 2 mistakes is offered with a warning.

## Telling similar companies apart
Many names repeat, so each result shows number, state, incorporation date, status, capital and old name,
and says how many companies share the name.

## Limits
- English letters only; no sound-alike matching for very different spellings.
- Search checks every record, which suits 600 rows. A much larger list would need an index or a server.

## Languages and voice
- Switch between English and Hindi at the top. Company names stay as registered (English). The choice is remembered.
- Tap 🎤 and say a name, or "active companies in Delhi" / "दिल्ली की सक्रिय कंपनियाँ". Say "clear" or "साफ़ करो" to reset.
- `voice.js` matches spoken Hindi to English names by consonant sounds; `i18n.js` holds all the text.
- Voice needs Chrome or Edge, microphone permission and usually internet. The browser may send audio to its speech service.
- If the mic stays blocked on a double-clicked file, run `python3 -m http.server` and open `http://localhost:8000`.

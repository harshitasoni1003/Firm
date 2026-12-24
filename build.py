"""Run after editing companies.csv:  python3 build.py"""
import csv, json, pathlib, re
root = pathlib.Path(__file__).parent
with open(root / 'companies.csv', encoding='utf-8-sig', newline='') as f:
    rows = [{'number': r['company_number'], 'name': r['name'], 'oldName': r['old_name'],
             'state': r['state'], 'incorporated': r['incorporated'], 'status': r['status'],
             'capital': int(r['paid_up_capital_inr'])} for r in csv.DictReader(f)]
read = lambda n: (root / n).read_text(encoding='utf-8')
(root / 'data.js').write_text('const COMPANIES = ' + json.dumps(rows, ensure_ascii=False).replace('<', '\\u003c')
    + ";\nif (typeof module !== 'undefined') module.exports = COMPANIES;\n", encoding='utf-8')
# one-file copy of the whole app, easy to share
page = read('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>\n' + read('style.css') + '</style>')
page = re.sub(r'<script src="(.+?)"></script>', lambda m: '<script>\n' + read(m[1]) + '</script>', page)
(root / 'company-search.html').write_text(page, encoding='utf-8')
print(len(rows), 'companies built')

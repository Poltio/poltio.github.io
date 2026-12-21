# Rebuilds data/feed.js and data/flows.js from the snapshots (run in a folder that holds them):
#   feed.csv   the enriched feed (poltio-reports Items-With-Values-for-DS CSV)
#   flows/*.json   GET api.poltio.com/widget/content/{public_id} for each YR flow
#   x/xl/...   the unzipped enrichment xlsx from Poltio/issues#6644
# Usage: python3 tools/build.py <yves-rocher>/data
import csv, json, glob, sys, xml.etree.ElementTree as ET
OUT = sys.argv[1]
rows = list(csv.DictReader(open('feed.csv', encoding='utf-8')))
flows = {json.load(open(p))['public_id']: json.load(open(p)) for p in glob.glob('flows/*.json')}
# Fields any flow filter reads, plus what the demo shows.
FIELDS = ['brand','custom_label_0','custom_label_1','custom_label_2','google_product_category','ana_nota','feeling','yogunluk','koku_detay','bitkisel_icerik',
  'fragrance','main_fragrance','set_detay','set_detay2','label3_product_target','label4_product_step','gunluk_rutin','genc_cilt','yilbasi_2026','yilbasi_erkek',
  'primary_routine_code','secondary_routine_codes','primary_routine_type','recommended_timing','skin_type_fit','concern_tags','kullanimi','tag','ml','color','erkek_bakim','yaratici',
  'gunes_label1','gunes_label2','main_color_tone','noel_product_type','noel_product_type_2','spf_30','spf_50']
DEEP = {'CİLT BAKIMI', 'PARFÜM', 'PLEINES NATURES'}
num = lambda s: float(s.split()[0]) if s else 0
feed = []
for r in rows:
    p = {'id': r['id'], 'name': r['name'].strip(), 'img': r['image'], 'url': r['url'].split('?')[0], 'price': num(r['price']), 'sale': num(r['sale_price'])}
    d = ' '.join(r['description'].split())
    p['desc'] = d if r['custom_label_0'] in DEEP else d[:320]
    for f in FIELDS:
        if r[f].strip(): p[f] = r[f].strip()
    feed.append(p)
# Enriched moisturisers (xlsx sheet 1 and 2).
ns = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
X = 'x/xl/'
ss = [''.join(t.text or '' for t in si.iter(ns + 't')) for si in ET.parse(X + 'sharedStrings.xml').getroot()]
def sheet(n):
    return [[ss[int(c.find(ns + 'v').text)] if c.get('t') == 's' else (c.find(ns + 'v').text if c.find(ns + 'v') is not None else '') for c in r.iter(ns + 'c')]
            for r in ET.parse(X + f'worksheets/sheet{n}.xml').getroot().iter(ns + 'row')]
s1, s2 = sheet(1), sheet(2)
H = s1[0]
enrich = {}
for r in s1[1:]:
    e = dict(zip(H, r))
    enrich[e['SKU']] = {'series': e['Seri'], 'skin': e['skin_type_fit'], 'concern': e['concern_tags'], 'timing': e['recommended_timing'], 'texture': e['Doku'],
                        'ingredients': e['İçerik'], 'mapping': e['Mapping durumu'], 'labels': [x[2] for x in s2[1:] if x[0] == e['SKU']]}
# Flows: questions, answers, conditions, filters.
def trim(f):
    return {'id': f['public_id'], 'title': f['title'], 'questions': [{'id': q['id'], 'title': q['title'], 'if': [int(x) for x in str(q.get('conditions') or '').split(',') if x.strip()], **({'not': True} if q.get('condition_reverse') else {}),
        'answers': [{'id': a['id'], 'title': a['title'], **({'filter': a['search_filter']} if a.get('search_filter') else {}), **({'query': a['search_query']} if a.get('search_query') else {})} for a in q['answers']]} for q in f['questions']]}
H1 = '/* Generated from the Yves Rocher feed (DS 451797853994, read 21 Dec 2026), the enriched moisturiser sheet (Yves_Rocher_Nemlendirici_Free_Text.xlsx, Poltio/issues#6644)\n   and the live guided-selling contents (api.poltio.com/widget/content/{public_id}). Snapshots: the demo never calls the live API. */\n'
open(OUT + '/feed.js', 'w').write(H1 + 'window.FEED = ' + json.dumps(feed, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.ENRICH = ' + json.dumps(enrich, ensure_ascii=False, indent=0) + ';\n')
open(OUT + '/flows.js', 'w').write(H1 + 'window.FLOWS = ' + json.dumps([trim(f) for f in flows.values()], ensure_ascii=False, indent=0) + ';\n')
print(len(feed), len(enrich), len(flows))

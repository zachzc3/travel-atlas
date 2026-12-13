"""Build data/bucket.json from pins.json (map pins pulled from the Google My Maps .kmz exports).
Usage: python scripts/build_bucket.py <pins.json> data/bucket.json
Descriptions are reduced to short facts (stars, cuisine, city, country, dish); no copied prose."""
import json, sys, re
pins = json.load(open(sys.argv[1], encoding='utf8'))
def P(k): return pins['Bucket List Places/' + k]
r = lambda x: round(x, 4)
def field(desc, key):
    m = re.search(key + r':\s*([^<]+)', desc)
    return m.group(1).strip() if m else ''
out = {}
out['parks'] = [[n, r(a), r(o)] for n, a, o, f, d in P('Bucket List Places.kmz') if f == 'National Parks']
amer = P('Trip around America.kmz') + P('Sports, Museums, Around Americ.kmz')
def grp(folder):
    seen, res = set(), []
    for n, a, o, f, d in amer:
        if f == folder and n not in seen:
            seen.add(n); res.append([n, r(a), r(o)])
    return res
out['capitols'] = grp('All US Capitals')
out['stadiums'] = grp('Pro Stadiums (NFL & MLB)')
out['libraries'] = grp('Presidential Libraries')
out['americana'] = grp('Peak Americana')
out['monuments'] = grp('National Monuments')
out['venues'] = [[n, r(a), r(o), f] for n, a, o, f, d in P('Sporting Events Attended.kmz')]
out['food'] = [[re.sub(r'^\d+\.\s*', '', n), r(a), r(o), d[:60], int(re.match(r'(\d+)', n).group(1)) if re.match(r'\d+', n) else 0]
               for n, a, o, f, d in P('Food Lists.kmz')]
star = {'MICHELIN 3 Stars': 3, 'MICHELIN 2 Stars': 2, 'MICHELIN 1 Star': 1, 'Bib Gourmand': 0}
out['michelin'] = []
for n, a, o, f, d in P('Michelin Star USA.kmz'):
    if f not in star: continue
    parts = [p.strip() for p in d.split('<br>')]
    city = next((p for p in parts if p.endswith('USA')), '').replace(', USA', '')
    out['michelin'].append([n, r(a), r(o), star[f], field(d, 'Cuisine'), city])
out['unesco'] = []
for n, a, o, f, d in P('History & Nature.kmz'):
    out['unesco'].append([n, r(a), r(o), f, field(d, 'Country').split(',')[0]])
json.dump(out, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items()})

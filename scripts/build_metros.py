"""Build data/metros.json: every US Metropolitan Statistical Area with its 2024 population and member counties.
Usage: python scripts/build_metros.py <cbsa-est2024-alldata.csv>   (US Census Bureau, Vintage 2024)
Connecticut's member units are the 2022 planning regions; they're mapped back to the old counties the map uses."""
import csv, json, sys
CT = {'09110': ['09003', '09013'], '09120': ['09001'], '09130': ['09007'], '09140': ['09009', '09005'], '09150': ['09015'],
      '09160': ['09005'], '09170': ['09009'], '09180': ['09011'], '09190': ['09001']}
m = {}
for r in csv.DictReader(open(sys.argv[1], encoding='latin-1')):
    lsad = r['LSAD']
    if lsad == 'Metropolitan Statistical Area':
        m.setdefault(r['CBSA'], {})
        m[r['CBSA']].update(code=r['CBSA'], name=r['NAME'], pop=int(r['POPESTIMATE2024']))
    elif lsad == 'County or equivalent' and r['CBSA'] in m:
        fips = r['STCOU']
        m[r['CBSA']].setdefault('counties', [])
        for f in CT.get(fips, [fips]):
            if f not in m[r['CBSA']]['counties']: m[r['CBSA']]['counties'].append(f)
rows = sorted((v for v in m.values() if 'pop' in v and not all(c.startswith('72') for c in v.get('counties', ['72']))), key=lambda v: -v['pop'])  # 50 states + DC only
out = [[v['name'], v['pop'], v.get('counties', [])] for v in rows]
json.dump(out, open('data/metros.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print(len(out), out[:3], sum(1 for o in out if not o[2]))

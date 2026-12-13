"""Build data/towns.json: US incorporated places with 1,000+ people, for drive start/end points.
Usage: python scripts/build_towns.py <2024_Gaz_place_national.txt> <sub-est2024.csv> [ne_10m_populated_places_simple.geojson]
Rows: [name, state, lat, lon, population], biggest first.
With the Natural Earth file, also writes data/worldtowns.json: [name, country, lat, lon, population] for places outside the US."""
import csv, json, re, sys
SUFFIX = re.compile(r"\s+(\(balance\)|city and borough|consolidated government|unified government|metro government|metropolitan government|urban county|municipality|corporation|plantation|borough|village|city|town|CDP)(\s+\(balance\))?.*$", re.I)
coords = {}
with open(sys.argv[1], encoding='utf8') as f:
    for r in csv.DictReader(f, delimiter='\t'):
        r = {k.strip(): v.strip() for k, v in r.items()}
        coords[r['GEOID']] = (r['USPS'], float(r['INTPTLAT']), float(r['INTPTLONG']))
rows, seen = [], set()
with open(sys.argv[2], encoding='latin-1') as f:
    for r in csv.DictReader(f):
        if r['SUMLEV'] != '162': continue
        g = r['STATE'] + r['PLACE']; pop = int(r['POPESTIMATE2024'] or 0)
        if pop < 1000 or g not in coords: continue
        st, lat, lon = coords[g]
        name = SUFFIX.sub('', r['NAME'])
        name = re.sub(r'-(Davidson|Fayette|Richmond County|Clarke County|Cusseta-Chattahoochee County|Columbus)$', '', name).split('/')[0].strip()
        if (name, st) in seen: continue
        seen.add((name, st)); rows.append([name, st, round(lat, 4), round(lon, 4), pop])
rows.sort(key=lambda x: -x[4])
json.dump(rows, open('data/towns.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print(len(rows), rows[:4], [x for x in rows if x[1] == 'TN'][:3])

if len(sys.argv) > 3:
    feats = json.load(open(sys.argv[3], encoding='utf8'))['features']
    w = sorted(([f['properties']['name'], f['properties']['adm0name'], round(f['properties']['latitude'], 3), round(f['properties']['longitude'], 3), int(f['properties']['pop_max'])]
                for f in feats if f['properties']['adm0name'] != 'United States of America'), key=lambda r: -r[4])
    json.dump(w, open('data/worldtowns.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    print(len(w), 'world towns')

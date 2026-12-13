"""Build data/highways.json and data/population.json.
Usage: python scripts/build_overlays.py <ne_10m_roads.geojson> <co-est2024-alldata.csv>
Sources: Natural Earth 10m roads (public domain); US Census Bureau Vintage 2024 county estimates."""
import json, sys, csv
from shapely.geometry import shape, mapping
roads = json.load(open(sys.argv[1], encoding='utf8'))['features']
def pack(geom, tol):
    g = shape(geom).simplify(tol, preserve_topology=False)
    lines = [g] if g.geom_type == 'LineString' else list(getattr(g, 'geoms', []))
    return [[[round(x, 3), round(y, 3)] for x, y in l.coords] for l in lines if len(l.coords) > 1]
out = {'interstate': [], 'us': [], 'world': []}
for f in roads:
    p = f['properties']; t, lvl = p.get('type'), p.get('level')
    if p.get('sov_a3') == 'USA' and lvl == 'Interstate' and t in ('Major Highway', 'Beltway'):
        out['interstate'].append([p.get('label') or p.get('name') or '', pack(f['geometry'], 0.004)])
    elif p.get('sov_a3') == 'USA' and lvl == 'Federal' and t == 'Major Highway':
        out['us'].append([p.get('label') or p.get('name') or '', pack(f['geometry'], 0.006)])
    elif p.get('sov_a3') != 'USA' and t in ('Major Highway', 'Beltway') and p.get('continent') != 'North America x-fade':
        out['world'].append([p.get('label') or p.get('name') or '', pack(f['geometry'], 0.01)])
for k in out: out[k] = [r for r in out[k] if r[1]]
json.dump(out, open('data/highways.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print({k: len(v) for k, v in out.items()})

# County population (Vintage 2024). Connecticut's estimates now use planning regions, but the
# county map still has the 8 old counties, so those use the 2020 Census counts.
pop = {}
for r in csv.DictReader(open(sys.argv[2], encoding='latin-1')):
    if r['SUMLEV'] == '050':
        pop[r['STATE'] + r['COUNTY']] = int(r['POPESTIMATE2024'])
pop.update({'09001': 957419, '09003': 899498, '09005': 185186, '09007': 164245, '09009': 864835, '09011': 268555, '09013': 149788, '09015': 116418})
json.dump(pop, open('data/population.json', 'w'), separators=(',', ':'))
print(len(pop), sum(v for k, v in pop.items() if not k.startswith('091')))

# World cities with 300k+ people (US cities from 100k) (Natural Earth populated places), optional 3rd argument.
if len(sys.argv) > 3:
    feats = json.load(open(sys.argv[3], encoding='utf8'))['features']
    cities = sorted(([f['properties']['name'], round(f['geometry']['coordinates'][1], 3), round(f['geometry']['coordinates'][0], 3), f['properties']['adm0name'], int(f['properties']['pop_max'])]
                     for f in feats if f['properties']['pop_max'] >= 300000 or (f['properties']['adm0name'] == 'United States of America' and f['properties']['pop_max'] >= 100000)), key=lambda r: -r[4])
    json.dump(cities, open('data/cities.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    print(len(cities), cities[:3])

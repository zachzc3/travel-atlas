"""Build data/lakes.json: large lakes (Natural Earth 10m, scalerank <= 5) as a simplified GeoJSON FeatureCollection,
drawn over countries, provinces and counties so lakes always read as water.
Usage: python scripts/build_lakes.py <ne_10m_lakes.geojson>"""
import json, sys
from shapely.geometry import shape, mapping
feats = []
for f in json.load(open(sys.argv[1], encoding='utf8'))['features']:
    if f['properties']['scalerank'] > 5 or not f['geometry']: continue
    g = shape(f['geometry']).simplify(0.01, preserve_topology=True)
    if g.is_empty: continue
    m = mapping(g)
    def rnd(c):
        return [rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 3), round(c[1], 3)]
    feats.append({'type': 'Feature', 'properties': {'n': f['properties']['name']}, 'geometry': {'type': m['type'], 'coordinates': rnd(m['coordinates'])}})
json.dump({'type': 'FeatureCollection', 'features': feats}, open('data/lakes.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print(len(feats))

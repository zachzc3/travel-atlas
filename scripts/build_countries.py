"""Build data/countries.json: {map name: [population, continent, ISO 3166-1 alpha-2 (lowercase, for flags)]} from Natural Earth 50m admin-0 countries.
Usage: python scripts/build_countries.py <ne_50m_admin_0_countries.geojson>
Names match world-atlas countries-50m (Natural Earth NAME field)."""
import json, sys
out = {}
for f in json.load(open(sys.argv[1], encoding='utf8'))['features']:
    p = f['properties']
    iso = (p.get('ISO_A2_EH') if p.get('ISO_A2_EH') not in (None, '-99') else p.get('ISO_A2')) or ''
    out[p['NAME']] = [int(p['POP_EST'] or 0), p['CONTINENT'], iso.lower() if iso != '-99' else '']
out['Macedonia'] = out.get('North Macedonia', [1836713, 'Europe', 'mk'])
json.dump(out, open('data/countries.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print(len(out), sorted({v[1] for v in out.values()}))

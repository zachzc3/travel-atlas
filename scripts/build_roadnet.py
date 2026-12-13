"""Build data/roadnet.json, the road network drives are routed on (not drawn).
US, Canada and Mexico: every Natural Earth 10m road except ferries (Interstates, US and state highways, secondary highways).
Elsewhere: major highways and beltways only.
Usage: python scripts/build_roadnet.py <ne_10m_roads.geojson>
Output: {"c": [class names], "r": [[class index, first lon,lat then deltas, all * 1000 as ints], ...]}"""
import json, sys
from shapely.geometry import shape, LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
NA = {'USA', 'CAN', 'MEX'}
CLASSES = ['Interstate', 'Major Highway', 'Secondary Highway', 'Road']
lines, cls_of = [], []
for f in json.load(open(sys.argv[1], encoding='utf8'))['features']:
    p = f['properties']; t = p['type']
    if t == 'Ferry Route' or not f['geometry']: continue
    na = p.get('sov_a3') in NA
    if not na and t not in ('Major Highway', 'Beltway'): continue
    cls = 0 if p.get('level') == 'Interstate' and t in ('Major Highway', 'Beltway', 'Bypass') else 1 if t in ('Major Highway', 'Beltway', 'Bypass') else 2 if t == 'Secondary Highway' else 3
    g = shape(f['geometry']).simplify(0.003, preserve_topology=False)
    for l in (g.geoms if g.geom_type == 'MultiLineString' else [g]):
        if not l.is_empty and len(l.coords) > 1: lines.append(l); cls_of.append(cls)
# split every road where it crosses another so crossings become junctions
noded = unary_union(lines)
tree = STRtree(lines)
out = []
for seg in noded.geoms:
    mid = seg.interpolate(0.5, normalized=True)
    near = tree.query(mid.buffer(1e-6))
    cls = min((cls_of[i] for i in near), default=3)
    q = [int(round(v * 1000)) for xy in seg.coords for v in xy]
    out.append([cls, q[:2] + [q[i] - q[i - 2] for i in range(2, len(q))]])  # first point, then deltas
json.dump({'c': CLASSES, 'r': out}, open('data/roadnet.json', 'w'), separators=(',', ':'))
print(len(out))

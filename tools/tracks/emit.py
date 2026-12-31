import json
O=json.load(open('out.json'));r=lambda v:json.dumps(v,separators=(',',':'))
L=['''// The long courses of the 3D drive (Paul, 2026-12-31: "Make the track at least 120 seconds long, some up to 250 seconds" and "Add hidden shortcuts so as the player learns a map they can start benefitting from taking a secret route to get ahead").
// Drawn by tools/tracks/make.py, which keeps the pieces of a track apart and the bends round enough to ride. world.js takes these rows into PLACES. Metres everywhere.
// lap: about how many seconds a lap takes. path: x, z, x, z ... (corners: x, z, radius, for the race circuit). jumps: metres along the track, kind, height. cuts: secret routes, from a to b (metres along the track), with their own path.
// The rest is what stands in the gaps: pond, barn, fields (ramps: x, z, which way, height), islands, jetty, light, hops (floating ramps, metres along the track).
export const COURSES = {''']
for k,o in O.items():
    p=[];q=dict(dirt=170,mud=170,circuit=130,snowtrack=200,bay=135).get(k)
    if q:p.append('lap: %d'%q)
    if 'path' in o:p.append('path: '+r([v for q in o['path'] for v in q]))
    if 'corners' in o:p.append('corners: '+r(o['corners']))
    p.append('jumps: '+r(o['jumps']));p.append('cuts: [\n    '+',\n    '.join('{ a: %s, b: %s, p: %s }'%(c['a'],c['b'],r([v for q in c['p'] for v in q])) for c in o['cuts'])+']')
    for q in('pond','barn','fields','islands','jetty','light','hops'):
        if q in o:p.append(q+': '+r(o[q]))
    L.append('  %s: { '%k+',\n    '.join(p)+' },')
L.append('};');open('../../3d/courses.js','w').write('\n'.join(L)+'\n')

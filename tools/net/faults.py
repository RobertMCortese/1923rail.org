"""The main earthquake faults for the ride's maps -> faultlines.js.  python3 faults.py Qfaults_US_Database.shp OUT.js
Source (public domain): U.S. Geological Survey, 2020, Quaternary Fault and Fold Database for the Nation, https://doi.org/10.5066/P9BCVRCK
(https://earthquake.usgs.gov/static/lfs/nshm/qfaults/Qfaults_GIS.zip). Needs pyshp, pyproj, shapely."""
import sys,shapefile
from pyproj import Transformer
from shapely.geometry import LineString,MultiLineString
from shapely.ops import linemerge
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106)) # as ride_map/tools/grid.py
BOX=[-123.15,36.3,-120.85,38.75]
H=['historic','latest Quaternary'];L=H+['late Quaternary']  # moved in the last 15,000 years; in the last 130,000
PICK={'San Andreas fault zone':('San Andreas Fault',H),'Hayward fault zone':('Hayward Fault',H),'Calaveras fault zone':('Calaveras Fault',H),'Rodgers Creek fault':('Rodgers Creek Fault',H),
 'San Gregorio fault zone':('San Gregorio Fault',L),'Concord fault':('Concord Fault',H),'Green Valley fault':('Green Valley Fault',H),'Greenville fault zone':('Greenville Fault',H),
 'Sargent fault zone':('Sargent Fault',H),'Zayante-Vergeles fault zone':('Zayante-Vergeles Fault',L),'West Napa fault':('West Napa Fault',H)}
G={}
for q in shapefile.Reader(sys.argv[1]).iterShapeRecords(bbox=BOX):
    d=q.record.as_dict();p=PICK.get(d['fault_name'])
    if not p or d['age'] not in p[1]:continue
    a=list(q.shape.parts)+[len(q.shape.points)]
    for i,j in zip(a,a[1:]):
        l=[T.transform(*c[:2]) for c in q.shape.points[i:j]]
        if len(l)>1:G.setdefault(p[0],[]).append([(round(x-OX,1),round(z-OZ,1)) for x,z in l])
o=[]
for n,S in G.items():
    m=linemerge(MultiLineString(S));m=[m] if isinstance(m,LineString) else list(m.geoms)
    P=[]
    for l in m:
        c=[round(v) for p in l.simplify(6).coords for v in p]
        if len(c)>=4:P.append(c)
    o.append((n,P));print(n,len(S),'->',len(P),sum(map(len,P))//2)
s='// Main earthquake faults near the ride, grid metres (east, north). Made by tools/net/faults.py from the USGS Quaternary Fault and Fold Database\n// (2020, https://doi.org/10.5066/P9BCVRCK, public domain).\nconst FAULTS=['+',\n'.join('{n:"%s",p:[%s]}'%(n,',\n'.join('['+','.join(map(str,l))+']' for l in P)) for n,P in o)+'];\n'
open(sys.argv[2],'w').write(s);print(len(s))

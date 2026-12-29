"""Takes out today's streets that run through the grounds of places that stood there in 1923 (Idora Park, the ball ground, big buildings)."""
import json,glob,numpy as np,re
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
P=json.load(open('/tmp/w/net/ri/places.json'));R='/work/ride/'
def bx(x,z,b,a,c):
    s,k=np.sin(np.radians(b)),np.cos(np.radians(b));return Polygon([(x+u*k+v*s,z-u*s+v*k) for u,v in[(-a,-c),(a,-c),(a,c),(-a,c)]])
src=open(R+'rimarks.js').read();m=re.search(r'const P=\{(.*?)\};',src).group(1);B=[bx(*map(float,q.split(','))).buffer(6) for q in re.findall(r'\[([^\]]*)\]',m)]
U=unary_union(B);n=0
for f in sorted(glob.glob(R+'townOR*.json')):
    t=json.load(open(f));k=f[-8:-5];o=json.load(open(f'/tmp/w/net/part{k}.json'));out=[]
    for r in t['roads']:
        q=np.array(r['p'])+[o['dx'],o['dz']]
        if len(q)<2:continue
        l=LineString(q)
        if not l.intersects(U):out.append(r);continue
        d=l.difference(U);n+=1
        for g in getattr(d,'geoms',[d]):
            if g.length>30:out.append({**r,'p':(np.array(g.coords)-[o['dx'],o['dz']]).round(1).tolist()})
    t['roads']=out;json.dump(t,open(f,'w'),separators=(',',':'))
print('cut',n)

"""Takes out today's streets that run through the grounds of places that stood there in 1923 (Idora Park, the ball ground, big buildings)."""
import json,glob,numpy as np,re
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
P=json.load(open('/tmp/w/net/eb/places.json'));R='/work/ride/'
def bx(x,z,b,a,c):
    s,k=np.sin(np.radians(b)),np.cos(np.radians(b));return Polygon([(x+u*k+v*s,z-u*s+v*k) for u,v in[(-a,-c),(a,-c),(a,c),(-a,c)]])
src=open(R+'ebmarks.js').read();m=re.search(r'const P=\{(.*?)\};',src).group(1);B=[bx(*map(float,q.split(','))).buffer(6) for q in re.findall(r'\[([^\]]*)\]',m)]
B+=[bx(-25657+i*8,79950-i*29,164,44,11).buffer(6) for i in range(4)]+[Polygon([(-24428,77500),(-24416.6,77555),(-24396.3,77555),(-24423.8,77500)]).buffer(8),Polygon(P['idora']).buffer(-4),bx(-24610,77372,206,30,24).buffer(4)]
U=unary_union(B);n=0
for f in sorted(glob.glob(R+'townOA*.json')):
    t=json.load(open(f));k=f[-9:-5];o=json.load(open(f'/tmp/w/net/part{k}.json'));out=[]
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

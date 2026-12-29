"""Decides which names go where on the drawn ground, once for the whole map, so that tiles agree. Names read off real sheets
(labels.json) come first; then creeks, 1923 stations, and hills and valleys from the USGS name list where nothing else is near."""
import json,re,numpy as np
from shapely.geometry import LineString,MultiLineString,Polygon,box
from shapely.ops import linemerge
from shapely.strtree import STRtree
from grid import *
import drawn as D
def curve(p,n=60):
    p=np.array(p,float)
    if len(p)==2:return p
    t=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]);u=np.linspace(0,t[-1],n);c=[np.polyfit(t,p[:,i],min(2 if len(p)<5 else 4,len(p)-1)) for i in(0,1)];return np.column_stack([np.polyval(k,u) for k in c])
def lr(p):return p if p[-1][0]-p[0][0]>=-.35*abs(p[-1][1]-p[0][1]) else p[::-1]
def plan():
    out=[];taken=[]
    def free(g):return not any(g.intersects(o) for o in taken)
    def open_ground(p):p=np.asarray(p,float);return not D.covered(p[:,0],p[:,1]).any()
    def path(t,p,f,h,ink='black',spread=False,force=False):
        p=np.asarray(p,float);g=LineString(p).buffer(h*.62)
        if not open_ground(p) or not force and not free(g):return False
        taken.append(g);out.append(dict(k='path',t=t,p=p.round(1).tolist(),f=f,h=h,ink=ink,spread=spread));return True
    def word(t,x,z,f,h,ink='black',sides='rltb',force=False,gap=60):
        w=max(len(a) for a in t.split('\n'))*h*.52;n=t.count('\n')+1
        for s in sides:
            x0,z0,a={'r':(x+gap,z,'lm'),'l':(x-gap-w,z,'rm'),'t':(x-w/2,z+gap+h*.6,'mm'),'b':(x-w/2,z-gap-h*.6,'mm')}[s];g=box(x0,z0-h*.55*n,x0+w,z0+h*.55*n)
            if open_ground(g.exterior.coords) and (force or free(g)):taken.append(g);out.append(dict(k='word',t=t,p=[[x+gap if s=='r' else x-gap if s=='l' else x,z0]],f=f,h=h,ink=ink,a=a));return True
        return False
    seen=set();spots=[]
    for q in D.LAB:
        p=np.array([to_grid(*a) for a in q['at']]);k=q['kind'];n=q['name'];seen.add(re.sub(r'\W','',n.lower().replace('mt.','mount').replace('mt ','mount ')));spots.append(p.mean(0));dn=k=='grant' and p[-1][1]>p[0][1]
        if k=='grant':path(n,p if dn else lr(p),'roman',310,spread=True,force=True)
        elif k=='ridge':path(n,curve(lr(p)),'block',185,spread=True,force=True)
        elif k=='small':path(n,curve(lr(p)),'block',150)
        elif k=='county':
            v=p[1]-p[0];v=v/np.hypot(*v);o=np.array([-v[1],v[0]])*105;L=np.hypot(*(p[1]-p[0]))
            path(n,p+o*.75,'roman',135,force=True);path(q['below'],p-o*1.35,'roman',135,force=True)
        elif k=='town':word(n,*p[0],'roman',190 if q.get('big') else 160,force=True,sides='r',gap=0)
        elif k=='summit':
            x,z=p[0];e=top(x,z,650);word(n,x,z,'block',150,sides='r',force=True,gap=0);word(str(e),x,z-150,'block',120,'brown',sides='r',force=True,gap=60)
    for big in('big','small'):
        for n in D.CFG['places'][big]:
            q=[a for a in D.A['names'] if a[0]==n and a[1]=='Populated Place']
            if q and word(n,q[0][2],q[0][3],'roman',210 if big=='big' else 165):seen.add(re.sub(r'\W','',n.lower()))
    # creeks: italics along the water
    names={}
    for (n,v),l in D.A['flow_']:
        if n:names.setdefault(n,[]).append(l)
    J=[]
    for n,ls in names.items():
        m=linemerge(MultiLineString([LineString(np.round(l,0)) for l in ls if len(l)>1]))
        for g in (m.geoms if hasattr(m,'geoms') else [m]):
            if g.length>1800:J.append((g.length,n,g))
    for L,n,g in sorted(J,key=lambda a:-a[0]):
        t=n.replace('Creek','Creek');need=len(t)*160*.5*1.4;k=max(1,int(L//9500))
        for i in range(k):
            for sh in(0,.12,-.12,.24,-.24,.34,-.34):
                c=L*((i+.5+sh)/k);a,b=c-need/2,c+need/2
                if a<0 or b>L:continue
                p=np.array([g.interpolate(u).coords[0] for u in np.linspace(a,b,40)]);
                u=np.linspace(-1,1,40);s=np.column_stack([np.polyval(np.polyfit(u,p[:,j],4),u) for j in(0,1)]);flip=s[0].copy();s=lr(s);p=p if (s[0]==flip).all() else p[::-1]
                if np.hypot(*(s[-1]-s[0]))<need*.72:continue
                d=np.gradient(s,axis=0);d/=np.hypot(*d.T)[:,None]+1e-9;s=s+np.column_stack([-d[:,1],d[:,0]])*max(95,40+np.abs(((s-p)*np.column_stack([-d[:,1],d[:,0]])).sum(1)).max())
                if path(t,s,'italic',160,'black',spread=True):break
    for f in json.load(open('/work/project/bayarea/stations.geojson'))['features']:
        n=f['properties']['name'];q=re.sub(r'\W','',n.lower())
        if q in seen:continue
        x,z=to_grid(*f['geometry']['coordinates'][:2])
        if word(n,x,z,'roman',150):seen.add(q)
    S=np.array(spots)
    for n,c,x,z in sorted(D.A['names'],key=lambda a:({'Summit':0,'Ridge':1,'Range':1,'Valley':2}.get(a[1],9),a[0])):
        q=re.sub(r'\W','',n.lower())
        if q in seen or c not in('Summit','Ridge','Range','Valley') or D.covered(np.array([x]),np.array([z]))[0] or np.hypot(*(S-(x,z)).T).min()<5000:continue
        if c=='Summit':
            if word(n.replace('Mount ','Mt. '),x,z,'block',140):seen.add(q);word(str(top(x,z)),x,z-140,'block',115,'brown',sides='rl')
        else:
            a=axis(x,z);w=len(n)*150*.62/2;v=np.array([np.cos(a),np.sin(a)])
            if path(n,lr(np.array([(x,z)-v*w,(x,z)+v*w])),'block',140):seen.add(q)
    return out
def patch(x,z,r):
    h=D._H[0];lo,la=to_ll(x,z);i,j=int((D.DN-la)/D.DR),int((lo-D.DW)/D.DR);k=int(r/28);return h[max(0,i-k):i+k+1,max(0,j-k):j+k+1]
def top(x,z,r=220):return int(round(patch(x,z,r).max()/.3048))
def axis(x,z):
    """The way the land runs here, from the slopes round about."""
    a=patch(x,z,1200)
    if min(a.shape)<2:return 0.
    gy,gx=np.gradient(a,30.9,24.6);gy=-gy;return .5*np.arctan2(2*(gx*gy).sum(),(gx*gx-gy*gy).sum())+np.pi/2
if __name__=='__main__':
    D._H=D.dem();D.ready();o=plan();json.dump(o,open(D.HERE+'/plan.json','w'));print(len(o),[q['t'] for q in o][:400])

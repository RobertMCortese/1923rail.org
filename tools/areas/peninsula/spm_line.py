"""The real tracks at San Jose: the main line from the depot by College Park to Santa Clara (spm), and the Los Gatos line from College Park to West San Jose (wye).
Track from OpenHistoricalMap; the depot approach is the loop's own line."""
import json,sys,numpy as np
from lp_base import T,OX,OZ
import sar_line as M
W={}
for fn in('/tmp/w/ohm23/rail.json','/tmp/w/net/sar/ohm.json','/tmp/w/loop/ohm.json'):
    for e in json.load(open(fn))['elements']:
        if e.get('type')=='way' and e.get('geometry'):
            X,Z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);W.setdefault(e['id'],(np.c_[np.array(X)-OX,np.array(Z)-OZ],e.get('tags',{})))
L=np.load('/tmp/w/loop/line.npz');LS,Ls=L['S'],L['s']
if __name__=='__main__':
    if len(sys.argv)>1:
        for i,(P,t) in W.items():
            if ((P[:,0]>3500)&(P[:,0]<9100)&(P[:,1]>23500)&(P[:,1]<29500)).any() and t.get('railway')=='rail' and not t.get('service'):print(i,t.get('start_date'),t.get('end_date'),t.get('name'),P.round().astype(int).tolist()[:60])
        X,Z=T.transform(-121.9363,37.3530);print('Santa Clara depot',X-OX,Z-OZ)
    from scipy.interpolate import CubicSpline
    def loop(a,b):return LS[(Ls>=a)&(Ls<=b)][::6]
    def near(x,z,lo=111000,hi=117000):
        m=(Ls>lo)&(Ls<hi);i=np.hypot(LS[m,0]-x,LS[m,1]-z).argmin();return float(Ls[m][i]),float(np.hypot(LS[m,0]-x,LS[m,1]-z).min())
    main=W[200655253][0];spc=W[200223561][0];nw=W[200228229][0]
    ks=np.flatnonzero((spc[:,0]>=5700)&(spc[:,1]<27400));j=[i for i in ks if abs(spc[i,0]-7613)<2][0]
    for q in main:print(q.round().tolist(),near(*q))
    a,_=near(8760,26030);b,_=near(8524,24374);print('leaves the loop at',a,'joins at',b)
    m=[tuple(p) for p in loop(111750,a-20)]+[tuple(p) for p in main[::-1] if p[0]<8700 and p[0]>7600]+[(7613-1877*t,26213+1157*t) for t in np.linspace(.05,.97,24)]+[(5551,27490),(4900,27847)]
    w=[(7613-1877*t,26213+1157*t) for t in np.linspace(.42,.02,12)]+[tuple(p) for p in spc[j:] if p[1]>24600]+[tuple(p) for p in loop(b+60,116400)]
    for P,n in((m,'spm'),(w,'wye')):
        S,u=M.make(P,n)
        for nm,x,z in(('San Jose',*LS[np.searchsorted(Ls,112700)]),('College Park',7436,26322),('Santa Clara',5529,27466),('West San Jose',*LS[np.searchsorted(Ls,114800)])):
            d=np.hypot(S[:,0]-x,S[:,1]-z)
            if d.min()<60:print(nm,int(u[d.argmin()]),round(d.min(),1))

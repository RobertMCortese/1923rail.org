"""Other railroads seen from the Saratoga trolley: the Southern Pacific, its Mayfield cutoff of 1908, and the other electric tracks."""
import sys;sys_keys=sys.argv[1:] or ['S1','S2','S3','G1','C1','9','10','M1','W1'];sys.argv=['x']
from lp_base import *
import lp_parts as Q
from scipy.spatial import cKDTree
R='/work/ride/';SIDE={'Santa Clara':-1,'Saratoga':1,'Congress Springs':1,'San Jose':1,'College Park':-1,'West San Jose':-1,'Campbell':1,'Vasona':1,'Los Gatos':1}
def rs(P,y=None,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])],u
def ground(S):
    t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];g=np.median([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-60,-40,-20,0,20,40,60)],0);return gaussian_filter1d(median_filter(g,41,mode='nearest'),25,mode='nearest')+.4
L=np.load('/tmp/w/loop/line.npz');lp=np.load('/tmp/w/loop/prof.npz')['y'];LS,Ls=L['S'],L['s']
d=json.load(open(R+'line.json'));m1=np.c_[d['x'],d['z']];y1=np.array(d['y'])
o=json.load(open('/tmp/w/net/sar/ohm.json'));W={}
def lines(name):
    q=np.load(f'/tmp/w/net/{name}/line.npz');return q['S'],np.load(f'/tmp/w/net/{name}/prof.npz')['y'],q['s']
def cut(d,S,y,depots=(),**k):
    ins=(S[:,0]>d['dx']+30)&(S[:,1]>d['dz']+30)&(S[:,0]<d['dx']+d['nx']*6-30)&(S[:,1]<d['dz']+d['nz']*6-30);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));out=[]
    for a,b in zip(r[::2],r[1::2]):
        if b-a<30:continue
        out.append(dict(x=[round(float(v-d['dx']),2) for v in S[a:b,0]],y=[round(float(v),2) for v in y[a:b]],z=[round(float(v-d['dz']),2) for v in S[a:b,1]],step=5,depots=[dict(name=n,s=int((i-a)*5),side=SIDE[n]) for n,i in depots if a<=i<b],**k))
    return out
cs=[(q[0],int(np.abs(Ls-q[1]).argmin())) for q in [p for p in Q.P if p[0]=='10'][0][3]]
mc,_=rs(json.load(open("/tmp/w/net/sar/mayfield.json")))
MA,my,ms=lines('spm');WA,wy,ws=lines('wye')
def off(e,S,r=5.2):   # leaves out what runs over the line's own rails
    out=[]
    T=np.c_[e['x'],e['z']];ok=np.r_[0,(cKDTree(S).query(T)[0]>r).astype(int),0];q=np.flatnonzero(np.diff(ok))
    for a,b in zip(q[::2],q[1::2]):
        if b-a>12:out.append({**e,**{k:e[k][a:b] for k in 'xyz'},'depots':[{**p,'s':p['s']-int(a)*5} for p in e['depots'] if a<=p['s']/5<b]})
    return out
def side(S,s,a,b,w):   # a second track, w metres to the right
    m=(s>a)&(s<b);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];f=np.clip(np.minimum(s-a,b-s)/90,0,1);f=f*f*(3-2*f);return (S+np.c_[t[:,1],-t[:,0]]*(w*f)[:,None])[m],m
MD=[('San Jose',189),('College Park',540),('Santa Clara',985)];WD=[('West San Jose',638)];TW=(1200,5655,3.96)
def real(d,own=None,**k):   # the main line, its second track and the Los Gatos line by College Park
    M2,m2=side(MA,ms,*TW);q=cut(d,MA,my,MD,**k)+cut(d,M2,my[m2],second=1,plain=1)+cut(d,WA[ws>1000],wy[ws>1000],[(n,i-int((ws<=1000).sum())) for n,i in WD],**({'plain':1} if k.get('plain') else {}))
    return [f for e in q for f in off(e,own)] if own is not None else q
C,cy,cs_=lines('cam');A,ay,as_=lines('sar');G,gy,gs=lines('con')
for key in sys_keys:
    f=R+f'line{key}.json';d=json.load(open(f));q=[]
    def lp_(a,b):m=(Ls>a)&(Ls<b);k0=int((Ls<=a).sum());return cut(d,LS[m],lp[m],[(n,i-k0) for n,i in cs if k0<=i<k0+int(m.sum()) and n!='College Park'])
    if key=='S3':q+=lp_(111000,1e9)
    if key in('S1','C1'):q+=lp_(111000,111760)+real(d)+lp_(116390,1e9)
    if key in('9','10'):
        O=np.c_[d['x'],d['z']];q+=[{**e,'depots':[p for p in e['depots'] if p['name']=='College Park']} for e in real(d,O,plain=1)]
        for e in q:
            if e['depots'] and key=='10':e['sites']='CP'
    if key=='M1':M2,m2=side(MA,ms,*TW);q+=cut(d,M2,my[m2],second=1,plain=1)+[f for e in cut(d,WA,wy,plain=1) for f in off(e,MA-[d['dx'],d['dz']])]
    if key=='W1':M2,m2=side(MA,ms,*TW);q+=[f for e in cut(d,MA,my,plain=1)+cut(d,M2,my[m2],second=1,plain=1) for f in off(e,WA-[d['dx'],d['dz']],3.)]
    if key=='C1':q+=cut(d,A[as_>1880],ay[as_>1880],el=1)
    if key=='S1':q+=cut(d,C[cs_>1880],cy[cs_>1880],el=1)
    if key in('S1','S2'):   # Stevens Creek Road had two tracks as far as Meridian Corners
        m=(as_>20)&(as_<8545);t=np.gradient(A,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];f_=np.clip(np.minimum(as_-20,8545-as_)/60,0,1);f_=f_*f_*(3-2*f_);q+=cut(d,(A-np.c_[t[:,1],-t[:,0]]*(3.6*f_)[:,None])[m],ay[m],el=1,second=1)
    if key in('S2','S3'):q+=cut(d,mc,ground(mc),plain=1)+cut(d,G,gy,[('Saratoga',12),('Congress Springs',392)],el=1,sites='G1')
    if key=='G1':q+=cut(d,A[as_<17870],ay[as_<17870],el=1)+cut(d,A[as_>17880],ay[as_>17880],el=1)
    if key=='C1':
        for s in d['stations']:
            if s[0]=='Meridian Corners':s[0]='Meridian and Hamilton'
    P0=np.c_[d['x'],d['z']];Y0=np.array(d['y'])
    for e in q:   # where two lines cross, both rails lie at one height
        if e.get('second'):continue
        T=np.c_[e['x'],e['z']];dd,i=cKDTree(P0).query(T);j=int(dd.argmin())
        if dd[j]<8:e['y']=(np.array(e['y'])+(Y0[i[j]]-e['y'][j])*np.exp(-((np.arange(len(T))-j)*5/230.)**2)).round(2).tolist()
    d['steam']=q;json.dump(d,open(f,'w'),separators=(',',':'))
    P=np.c_[d['x'],d['z']];print(key,[(len(e['x']),e['depots'],e.get('el'),e.get('plain')) for e in q])
    for e in q:
        T=np.c_[e['x'],e['z']];dd,i=cKDTree(T).query(P);j=dd.argmin()
        if dd[j]<8:print('  meets at',j*5,'height',d['y'][j],e['y'][i[j]])

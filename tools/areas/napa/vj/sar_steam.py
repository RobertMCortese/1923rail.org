"""Other railroads seen from the Saratoga trolley: the Southern Pacific, its Mayfield cutoff of 1908, and the other electric tracks."""
import sys;sys_keys=sys.argv[1:] or ['S1','S2','S3','G1','C1','9','10','M1','W1'];sys.argv=['x']
from lp_base import *
import lp_parts as Q
from scipy.spatial import cKDTree
R='/work/ride/';SIDE={'Santa Cruz':1,'Santa Clara':-1,'Saratoga':1,'Congress Springs':1,'San Jose':1,'College Park':-1,'West San Jose':-1,'Campbell':1,'Vasona':1,'Los Gatos':1}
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
z3=json.load(open(R+'line3.json'));i3=int((z3['stations'][0][1])/5);SCZ=np.array([z3['x'][i3]+z3['dx'],z3['z'][i3]+z3['dz']])
C,cy,cs_=lines('cam');A,ay,as_=lines('sar');G,gy,gs=lines('con')
CITY=['scl','cot','dlm','nag','glen','ten','wil','sev','lin','han']
WPL=np.array([(10830,30300),(10865,29980),(10905,29740),(10985,29400),(11100,28950),(11200,28480),(11310,28040),(11480,27650),(11600,27430),(11750,27235),(11888,27050),(11965,26900),(12010,26740),(12040,26560),(12048,26350),(12035,26150),(11985,25900),(11900,25650),(11780,25300),(11751,24900),(11755,24679),(11817,24584),(11900,24430),(12000,24250),(12130,24000)],float)
WPW=np.array([(9830,22640),(9350,22760),(8900,22900),(8700,23000),(8560,23170),(8430,23340),(8270,23560),(8190,23640),(8130,23800),(8160,23950),(8260,24120),(8360,24320),(8380,24500),(8370,24800),(8350,25060)],float)   # the branch of 1922 round Willow Glen, from the 1926 map
def smooth(P):q,_=rs(P);return np.c_[gaussian_filter1d(q[:,0],8,mode='nearest'),gaussian_filter1d(q[:,1],8,mode='nearest')]
def city(d,own=()):   # the other streetcar tracks, each street once
    out=[];seen=np.c_[d['x'],d['z']]
    for k in list(CITY)+(['sar','cam'] if key[0] in'JT' else []):
        if k in own:continue
        S,y,_=lines(k)
        for e in cut(d,S,y,el=1):
            for f in off(e,seen,6.):
                if len(f['x'])>9:out.append({**f,'depots':[]});seen=np.vstack([seen,np.c_[f['x'],f['z']]])
    return out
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
    if key=='U1':   # the Southern Pacific through the depot and along the beach, and the second track on Pacific Avenue
        U,uy,us=lines('uni');m=(us>995)&(us<1965);t=np.gradient(U,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];f_=np.clip(np.minimum(us-995,1965-us)/60,0,1);f_=f_*f_*(3-2*f_)
        q+=cut(d,LS[Ls<14450],lp[Ls<14450],[('Santa Cruz',int(np.hypot(*(LS[Ls<14450]-SCZ).T).argmin()))])+cut(d,(U-np.c_[t[:,1],-t[:,0]]*(3.6*f_)[:,None])[m],uy[m],el=1,second=1)
    if key in('U2','U3'):   # both other car lines, the second track on Pacific Avenue, and the Southern Pacific: mountain line (not where it is under Mission Hill), beach and Davenport line
        me='ocl' if key=='U2' else 'lav';O=np.c_[d['x'],d['z']];S_,y_,s_=lines(me);m=(s_>5)&(s_<395);t=np.gradient(S_,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];f_=np.clip(np.minimum(s_-5,395-s_)/60,0,1);f_=f_*f_*(3-2*f_)
        q+=cut(d,(S_-np.c_[t[:,1],-t[:,0]]*(3.6*f_)[:,None])[m],y_[m],el=1,second=1);seen=O
        for k in('lav' if key=='U2' else 'ocl','uni'):
            S,y,_=lines(k)
            for e in cut(d,S,y,el=1):
                for h_ in off(e,seen,6.):
                    if len(h_['x'])>9:q.append({**h_,'depots':[]});seen=np.vstack([seen,np.c_[h_['x'],h_['z']]])
        z2=json.load(open(R+'line2.json'));S2=np.c_[np.array(z2['x'])+z2['dx'],np.array(z2['z'])+z2['dz']];y2=np.array(z2['y']);dp=height(S2[:,0],S2[:,1])-y2;hid=dp>3.5;r=np.flatnonzero(np.diff(np.r_[0,(~hid).astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>30 and S2[a,1]>-14200:q+=cut(d,S2[a:b],y2[a:b],plain=1)
        hl=np.flatnonzero((height(LS[:,0],LS[:,1])-lp>3.5)&(Ls<-190))[-1]+1;m=(Ls>=Ls[hl])&(Ls<14450);q+=cut(d,LS[m],lp[m],[('Santa Cruz',int(np.hypot(*(LS[m]-SCZ).T).argmin()))])
        V,vy,vs=lines('dvr');SPT=cKDTree(LS[Ls<14450]);a=int(np.flatnonzero(SPT.query(V)[0]>3.5)[0]);q+=cut(d,V[a:],vy[a:],plain=1)
    if key=='D1':   # the main line and the mountain line through the depot, and the streetcars on Pacific Avenue
        O=np.c_[d['x'],d['z']];z2=json.load(open(R+'line2.json'));S2=np.c_[np.array(z2['x'])+z2['dx'],np.array(z2['z'])+z2['dz']];U,uy,us=lines('uni')
        q+=[f for e in cut(d,LS[Ls<14450],lp[Ls<14450],plain=1) for f in off(e,O,3.)]+[f for e in cut(d,S2[-420:-60],np.array(z2['y'])[-420:-60],plain=1) for f in off(e,O,3.)]+cut(d,U,uy,el=1)
        V,_=rs([(-17318,-10010),(-17340,-9950),(-17338,-9890),(-17305,-9835),(-17255,-9803),(-17180,-9788),(-16900,-9745),(-16660,-9715),(-16600,-9690),(-16553,-9640),(-16510,-9535),(-16475,-9400),(-16425,-9260),(-16370,-9150),(-16320,-9040),(-16290,-8950),(-16280,-8860)]);V=np.c_[gaussian_filter1d(V[:,0],4,mode='nearest'),gaussian_filter1d(V[:,1],4,mode='nearest')]   # the cement company's quarry line, newly under wire
        vy=gaussian_filter1d(median_filter(height(V[:,0],V[:,1]),31,mode='nearest'),22,mode='nearest')+.35;V=V[:206];vy=vy[:206];print('quarry',vy[::20].round(1),(np.diff(vy)/5*100).max().round(1));q+=cut(d,V,vy,el=1)
    if key=='H1':   # the Coast Line through Gilroy and on to Pajaro
        q+=[f for e in cut(d,LS[(Ls>50000)&(Ls<70000)],lp[(Ls>50000)&(Ls<70000)],plain=1) for f in off(e,np.c_[d['x'],d['z']],3.)]
    if key=='B1':   # the line over the mountains through Felton
        z2=json.load(open(R+'line2.json'));S2=np.c_[np.array(z2['x'])+z2['dx'],np.array(z2['z'])+z2['dz']];q+=[f for e in cut(d,S2,np.array(z2['y']),plain=1) for f in off(e,np.c_[d['x'],d['z']],3.)]
    if key in('T1','T2'):   # the Southern Pacific on Fourth Street, the Western Pacific's new line of 1922, and the streetcars on First Street
        O=np.c_[d['x'],d['z']];WP=np.array([(10830,30300),(10865,29980),(10905,29740),(10985,29400),(11100,28950),(11200,28480),(11310,28040),(11480,27650),(11600,27430),(11750,27235),(11888,27050),(11965,26900),(12010,26740),(12040,26560),(12048,26350),(12035,26150),(11985,25900),(11900,25650),(11780,25400)],float);WP,_=rs(WP);WP=np.c_[gaussian_filter1d(WP[:,0],8,mode='nearest'),gaussian_filter1d(WP[:,1],8,mode='nearest')]
        q+=cut(d,WP,ground(WP),plain=1)
        if key=='T1':q+=lp_(109500,116000)+city(d)
    if key[0]=='J':
        import sjc_def as D_;O=np.c_[d['x'],d['z']];a_=[f for e in lp_(100000,111760)+real(d)+lp_(116390,129000) for f in off(e,O,3.)];q+=a_+[f for W_ in(WPL,WPW) for e in cut(d,smooth(W_),ground(smooth(W_)),plain=1) for f in off(e,O,3.)]+city(d,(D_.LOF[key],))
    if key[0]=='J' or key=='T1':   # two tracks on Santa Clara Street, The Alameda and the middle of First Street
        import sjc_def as D_;k_='sjs' if key=='T1' else D_.LOF[key];ab={'sjs':(20,2965),'scl':(2560,8200),'ten':(20,1335),'cot':(1750,3265),'wil':(310,1825),'sev':(310,1880),'lin':(15,450)}.get(k_)
        if ab:
            S_,y_,s_=lines(k_);m=(s_>ab[0])&(s_<ab[1]);t=np.gradient(S_,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];f_=np.clip(np.minimum(s_-ab[0],ab[1]-s_)/60,0,1);f_=f_*f_*(3-2*f_);q+=cut(d,(S_-np.c_[t[:,1],-t[:,0]]*(3.6*f_)[:,None])[m],y_[m],el=1,second=1)
    if key in('C1','S1','M1'):q+=city(d)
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

"""Joins San Jose to Niles by Milpitas (KA to KC, metres from 2700000): python3 mil_add.py RIDE. Run once, after lp_prep.py for the three."""
import json,os,re,sys,numpy as np
sys.path.insert(0,'/work/net');os.environ.setdefault('LINE','mil');os.environ.setdefault('DEM','/tmp/w/net/mil/dem.tif');R=sys.argv[1].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf
from lp_base import height
import importlib.util;B=2700000.;KEYS=('KA','KB','KC')
G=lambda d:np.c_[np.array(d['x'])+d['dx'],np.array(d['z'])+d['dz'],d['y']];W=lambda d,q:np.c_[np.array(q['x'])+d['dx'],np.array(q['z'])+d['dz'],q['y']]
L=np.load('/tmp/w/net/mil/line.npz');ME=np.c_[L['S'],np.load('/tmp/w/net/mil/prof.npz')['y']]
def res(P):c=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1],5.);return np.c_[[np.interp(u,c[k],P[k,i]) for i in range(P.shape[1])]].T
# the Western Pacific's branch: Niles to Milpitas beside the Southern Pacific, then toward the east side of San Jose
sys.path.insert(0,'/work/net/ml');import mil_line as M;from ntd import way
t=np.gradient(ME[:,:2],axis=0);t/=np.hypot(*t.T)[:,None];s=L['s'];i=np.flatnonzero((s<21700)&(s>12400))[::-1];o=np.interp(s[i],[12400,13000,14300,16800,17500,21700],[6,18,18,20,40,26]);par=ME[i,:2]+np.c_[t[i][:,1],-t[i][:,0]]*o[:,None];P=[*map(tuple,M.WPN),*map(tuple,par[::6])]
for k in(697,6964,8985,8854):
    w=way(k);w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1];P+=[tuple(q) for q in w if np.hypot(*(q-P[-1]))>4]
P=res(np.array(P));P=np.c_[gf(P[:,0],7,mode='nearest'),gf(P[:,1],7,mode='nearest')];y=gf(height(P[:,0],P[:,1]),22,mode='nearest')+.5;d,j=cKDTree(ME[:,:2]).query(P);w=np.clip((60-d)/30,0,1);y=y*(1-w)+ME[j,2]*w;WP=np.c_[P,gf(y,12,mode='nearest')]
m1,n1=json.loads(rd('lineM1.json')),json.loads(rd('lineN1.json'))
def cut(d,S,own,gap=4.,**k):
    X=d['dx'],d['dz'];q=cKDTree(own[:,:2]).query(S[:,:2])[0];ins=(S[:,0]>X[0]+40)&(S[:,1]>X[1]+40)&(S[:,0]<X[0]+d['nx']*6-40)&(S[:,1]<X[1]+d['nz']*6-40)&(q>gap);e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));o=[]
    for a,b in zip(e[::2],e[1::2]):
        if b-a>12:o.append(dict(x=[round(float(v-X[0]),2) for v in S[a:b,0]],y=[round(float(v),2) for v in S[a:b,2]],z=[round(float(v-X[1]),2) for v in S[a:b,1]],step=5,depots=[],**k))
    return o
SC=[(G(m1),{'plain':1})]+[(W(m1,q),{'el':1} if q.get('el') else {'plain':1}) for q in m1['steam']];NI=[(G(n1),{'plain':1})]+[(W(n1,q),{'plain':1}) for q in n1['steam']]
LD={}
for K in KEYS:
    d=json.loads(rd(f'line{K}.json'));own=G(d);q=[]
    for S_,k in(SC if K=='KA' else [])+[(WP,{'plain':1})]+(NI if K=='KC' else []):
        if k.get('plain') and S_ is not WP and cKDTree(ME[:,:2]).query(S_[:,:2])[0].max()<8:continue
        q+=cut(d,S_,own,**k)
    d['steam']=q;print(K,'other rails',[(len(e['x']),'el' if e.get('el') else '') for e in q]);wr(f'line{K}.json',json.dumps(d,separators=(',',':')));LD[K]=d
A=json.loads(rd('loop.json'));assert not any(p.get('key') in KEYS for p in A['parts'])
SD={'San Jose':0,'Milpitas':-1,'Warm Springs':1,'Irvington':-1,'Niles':-1};sm={'Wayne','Overacker'}
for K in KEYS:
    d=LD[K];A['parts'].append(dict(key=K,base=B+d['s0'],len=(len(d['x'])-1)*5.,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s_,SD.get(n,0),int(n in sm)] for n,s_ in d['stations'] if n!='Ruric'],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+K+'.png') for f in('height','plants','far')]))
    d['stations']=[q for q in d['stations'] if q[0]!='Ruric'];wr(f'line{K}.json',json.dumps(d,separators=(',',':')))
A['parts'].sort(key=lambda q:q['base']);n0=[p.get('key') for p in A['parts']].index('KA');assert n0==len(A['parts'])-3;wr('loop.json',json.dumps(A,separators=(',',':')));print('index',n0)
def ed(f,a,b,n=1):
    s=rd(f);assert s.count(a)==n,(f,a[:60],s.count(a));wr(f,s.replace(a,b))
s=rd('parts.js');k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();h=s[:k];j=h.rindex(')}')
add=""" // San Jose by Milpitas, Warm Springs and Irvington to Niles, metres from 2700000 (milpitas.js)
 inland({key:'KA',wet:0,crops:{pear:.2,prune:.24,apricot:.14,row:.26,hay:.16},beast:['horse','cow'],tanks:['San Jose'],pass:['Wayne']}),
 inland({key:'KB',wet:-.2,crops:{row:.34,hay:.34,apricot:.14,pear:.08,pasture:.1},beast:['cow','horse'],tanks:[]}),
 inland({key:'KC',wet:-.4,crops:{apricot:.32,row:.2,cherry:.1,prune:.12,hay:.26},beast:['cow','horse'],tanks:['Niles'],pass:['Overacker']}),
"""
assert "p.key[0]==='N'}" in h[j-40:j];h=h[:j]+',\n'+add.rstrip().rstrip(',')+h[j:]
t=s[k:e];z=t.rindex('];');q=t[:z].rstrip();q+='' if q.endswith(',') else ','
q+="\n {id:'milpitas',name:'San Jose by Milpitas to Niles',by:'Southern Pacific',a:%d,b:%d,stop:34,at:27e5}"%(n0,n0+2)
wr('parts.js',h+q+t[z:]+s[e:])
ed('index.html','<script src="montereycar.js"></script>','<script src="montereycar.js"></script><script src="milpitas.js"></script>')
ed('plan.js','bay:1,niles:1,','bay:1,niles:1,milpitas:1,');ed('plan.js',"(t.line==='niles'&&t.no!=='504'?'w':'')","(t.line==='niles'&&t.no!=='504'||t.line==='milpitas'?'w':'')")
ed('map.js',"k=g>=104e4&&g<11e5?'la'","k=g>=27e5&&g<28e5?'mil':g>=104e4&&g<11e5?'la'");ed('map.js','mty:[4200,','mil:[-9000,54500,24000,30500],mty:[4200,')
ed('pace.js','...MSRPACE]}','...MSRPACE,[2700000,15],[2701300,40],[2709900,25],[2711000,40],[2727900,15]]}');ed('parts.js','(PARTS.length-MSRLINES.reduce','(PARTS.length-3-MSRLINES.reduce')
s=rd('trains.js');a="niles:'Newark 0,";assert s.count(a)==1;s=s.replace(a,"milpitas:'San Jose 0,Wayne 3.4,Milpitas 6,Warm Springs 10.4,Irvington 13.9,Overacker 16.1,Niles 17.5',\n    "+a)
N=('San Jose','Wayne','Milpitas','Warm Springs','Irvington','Overacker','Niles')
def tr(no,name,t,back=0):
    q=[(n,v) for n,v in zip(N,t.split())];q=[(n,'' if v=='-' else v) for n,v in q];q=q[::-1] if back else q;return f"{no}|{name}||milpitas|"+','.join(n+' '+(v or 'f') for n,v in q)
X=[tr('91','San Francisco Passenger','6:05as 6:10af 6:16af 6:23af 6:29as - 6:37as'),tr('187','Niles Passenger','9:15as 9:20a 9:25af 9:31af 9:37af - 9:45as'),tr('95','San Francisco Passenger','4:10ps 4:15pf 4:20ps 4:26pf 4:34ps - 4:43ps'),
 tr('90','San Jose Passenger','8:35as 8:26af 8:21as 8:13af 8:07as - 8:00as',1),tr('188','San Jose Passenger','10:32as 10:25af 10:20as 10:10af 10:03as - 9:55as',1),tr('92','San Jose Passenger','1:50ps 1:41pf 1:36ps 1:28pf 1:22ps - 1:15ps',1),tr('96','San Jose Passenger','7:30ps 7:19pf 7:15ps 7:08pf 7:02ps - 6:57ps',1)]
i=s.index("504|Niles Passenger||niles|");s=s[:i]+'\n'.join(X)+'\n'+s[i:];wr('trains.js',s);print('joined')

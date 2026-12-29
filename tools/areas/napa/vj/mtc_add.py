"""Joins Monterey's streetcar (O4, metres from 1690000) after mt_join.py: python3 mtc_add.py RIDE. Run once."""
import json,os,re,sys,numpy as np
sys.path.insert(0,'/work/net');R=sys.argv[1].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
from scipy.spatial import cKDTree
B=1690000.
o4=json.loads(rd('lineO4.json'));o3=json.loads(rd('lineO3.json'));G=lambda d:np.c_[np.array(d['x'])+d['dx'],np.array(d['z'])+d['dz'],d['y']]
S3,S4=G(o3),G(o4)
def cut(d,S,own,s0,**k):
    X=d['dx'],d['dz'];ins=(S[:,0]>X[0]+40)&(S[:,1]>X[1]+40)&(S[:,0]<X[0]+d['nx']*6-40)&(S[:,1]<X[1]+d['nz']*6-40)&(cKDTree(own[:,:2]).query(S[:,:2])[0]>4)
    e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));o=[]
    for a,b in zip(e[::2],e[1::2]):
        if b-a>25:o.append(dict(x=[round(float(v-X[0]),2) for v in S[a:b,0]],y=[round(float(v),2) for v in S[a:b,2]],z=[round(float(v-X[1]),2) for v in S[a:b,1]],step=5,los=1,sp0=float(s0+a*5),**k))
    return o
P3=np.load('/tmp/w/net/mty/line.npz')['S'];y3=np.load('/tmp/w/net/mty/prof.npz')['y'];SP=np.c_[P3,y3]
sd={'Del Monte':-1,'Monterey':-1,'Pacific Grove':-1};q=cut(o4,SP,S4,0,depots=[])
for e in q:e['depots']=[dict(name=n,s=int(v-e['sp0']),side=sd[n]) for n,v in(('Del Monte',40890),('Monterey',42370),('Pacific Grove',46290)) if 60<v-e['sp0']<len(e['x'])*5-60]
o4['steam']=q;print('steam in O4',[(e['sp0'],len(e['x']),e['depots']) for e in q]);wr('lineO4.json',json.dumps(o4,separators=(',',':')))
o3['steam']=cut(o3,S4,S3,0,el=1,depots=[]);print('car in O3',[(e['sp0'],len(e['x'])) for e in o3['steam']]);wr('lineO3.json',json.dumps(o3,separators=(',',':')))
M=json.loads(rd('loop.json'));assert not any(p.get('key')=='O4' for p in M['parts'])
d=o4;M['parts'].append(dict(key='O4',base=B,len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+'O4.png') for f in('height','plants','far')]))
M['parts'].sort(key=lambda q:q['base']);wr('loop.json',json.dumps(M,separators=(',',':')));n0=[p.get('key') for p in M['parts']].index('O4');print('index',n0)
s=rd('parts.js');a="  age(x,z){const n=noise(x/170+3,z/170+9);return[.78+n*.3,.03]}}),\n";i=s.index(a,s.index("key:'O3'"))+len(a)
s=s[:i]+""" // Monterey and Pacific Grove streetcar, Oak Grove to the depot in Pacific Grove, metres from 1690000 (montereycar.js)
 inland({key:'O4',electric:1,birney:1,pines:1,main:{a:0,b:5310,half:[[0,8],[1240,9.2],[1640,7],[2380,9],[3640,10.5],[4985,6.8]],walk:5310,dirt:[[0,1000],[1660,2380]],rows:[[1100,1380,.4],[1380,1610,.95],[2990,3480,.5],[4720,4985,.85]]},sea:.1,wet:.2,streets:[[0,5315]],crops:{hay:.5,pasture:.5},beast:['horse','cow'],
  age(x,z){const n=noise(x/170+3,z/170+9);return[.78+n*.3,.03]}}),
"""+s[i:]
k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e];f=lambda a:int(a)+(1 if int(a)>=n0 else 0)
t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%(f(v[1]),f(v[2])),t);t=re.sub(r"(\['\w+','[^']*',)(\d+),(\d+),(\d)",lambda v:v[1]+'%d,%d,%s'%(f(v[2]),f(v[3]),v[4]),t)
i=t.index("{id:'alumrock'");t=t[:i]+"{id:'montereycar',name:'Monterey and Pacific Grove streetcar',by:'Monterey and Pacific Grove Railway',a:%d,b:%d,electric:1,stop:4.27,at:169e4,dest:'PACIFIC GROVE',town:1,hours:Array.from({length:68},(_,i)=>6.25+i/4)},\n "%(n0,n0)+t[i:];wr('parts.js',s[:k]+t+s[e:])
g=json.loads(rd('signs.json'));wr('signs.json',json.dumps({(str(f(q)) if q.isdigit() else q):v for q,v in g.items()},separators=(',',':')))
def ed(f,a,b):
    s=rd(f);assert s.count(a)==1,(f,a,s.count(a));wr(f,s.replace(a,b))
ed('index.html','<script src="cliffcar.js"></script>','<script src="cliffcar.js"></script><script src="montereycar.js"></script>')
ed('plan.js','hollister:1,monterey:1','hollister:1,monterey:1,montereycar:1')
ed('plan.js',"...SJWALK,","...SJWALK,['Monterey','Del Monte and Figueroa',3,.12],['Custom House','Monterey',6,.25],['Del Monte','Oak Grove',7,.55],['Pacific Grove','Pacific Grove depot',2,.1],['Hoffman Avenue','Hoffman and Lighthouse',4,.25],")
ed('pace.js',',[1700000,12]',',[1690000,18],[1691250,10],[1691650,18],[1692450,20],[1693520,10],[1693760,20],[1694710,12],[1700000,12]')
ed('santacruz.js','oceancliff|laveaga)$/','oceancliff|laveaga|montereycar)$/')
print('joined, lines from',n0,'moved by 1')

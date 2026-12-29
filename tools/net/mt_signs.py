"""street signs where streets of Monterey, Pacific Grove, Seaside and Castroville cross the rails: python3 mt_signs.py RIDE KEY..."""
import json,re,sys,pickle,numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
R=sys.argv[1].rstrip('/')+'/';T=Transformer.from_crs(4326,26910,always_xy=True)
SUF={'St':'ST','Ave':'AVE','Blvd':'BLVD','Dr':'DR','Pl':'PL','Rd':'RD','Ter':'TER','Ct':'CT','Way':'WAY','Ln':'LANE','Aly':'ALLEY'}
NO=re.compile(r'Hwy|State Rte|Fwy|Ramp|Rec|Trl|Path|Pkwy|Cannery Row|Del Monte Ctr|Window|Sloat|Tunnel|Plz|Pacific Coast|Military|^\w+ Cir$',re.I);OLD={'Cannery Row':'OCEAN VIEW AVE','Del Monte Blvd':'DEL MONTE AVE'}
rd=pickle.load(open('/tmp/w/net/mty/roads_today.pkl','rb'));G=json.load(open(R+'signs.json'));L=json.load(open(R+'loop.json'))['parts']
for K in sys.argv[2:]:
    q=[p for p in L if p.get('key')==K][0];D=np.array([q['dx'],q['dz']]);J=json.load(open(R+f'line{K}.json'));P=np.c_[J['x'],J['z']]
    tw=[(p,r['w'])for r in json.load(open(R+f'town{K}.json'))['roads'] if r['k']!='path' for p in r['p']];tree=cKDTree(np.array([p for p,_ in tw]));out=[]
    own=next((p.get('own',[]) for p in [q]),[]);skip=sys.modules['__main__'].__dict__.get('SKIP',{}).get(K,[])
    for n,_,g in rd:
        if not n or n in OLD:n=OLD.get(n)
        if not n or NO.search(n):continue
        g=np.array(g);X,Y=T.transform(g[:,0],g[:,1]);w=np.c_[X-588676,Y-4107097]-D
        if w[:,0].max()<0 or w[:,1].max()<0 or w[:,0].min()>q['nx']*6 or w[:,1].min()>q['nz']*6:continue
        for a,b in zip(w[:-1],w[1:]):
            v=b-a;A=P[:-1];u=P[1:]-A;c=u[:,0]*v[1]-u[:,1]*v[0];c[c==0]=1e-9;d=a-A;t=(d[:,0]*v[1]-d[:,1]*v[0])/c;r=(d[:,0]*u[:,1]-d[:,1]*u[:,0])/c
            for i in np.flatnonzero((t>=0)&(t<1)&(r>=-.02)&(r<=1.02)):
                l=np.hypot(*v);p=A[i]+u[i]*t[i]
                if l<.5 or abs(c[i])/l/np.hypot(*u[i])<.35 or tree.query(p)[0]>9:continue
                s=n.replace('.','').split();s[-1]=SUF.get(s[-1],s[-1]);N=' '.join(s).upper()
                if any(o[6]==N and np.hypot(o[1]-p[0],o[2]-p[1])<60 for o in out):continue
                out.append(['r',round(float(p[0]),1),round(float(p[1]),1),round(float(v[0]/l),3),round(float(v[1]/l),3),max(8,round(tw[tree.query(p)[1]][1])),N])
    G[K]=out;print(K,len(out),[o[6] for o in out])
json.dump(G,open(R+'signs.json','w'),separators=(',',':'))

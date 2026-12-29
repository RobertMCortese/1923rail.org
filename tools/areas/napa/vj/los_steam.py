"""The other tracks seen from the Palo Alto line: Southern Pacific's main line at Mayfield and Palo Alto, the Saratoga cars at Meridian Corners, the Stanford cars; and the Palo Alto line itself seen from those. Safe to run again."""
import json,numpy as np
from scipy.spatial import cKDTree
R='/work/ride/';J=lambda k:json.load(open(R+f'line{k}.json'))
def G(k):
    d=J(k);return np.c_[np.array(d['x'])+d['dx'],np.array(d['z'])+d['dz'],d['y']],d
def join(*K):
    o=G(K[0])[0]
    for k in K[1:]:
        p=G(k)[0];q=cKDTree(p[:,:2]).query(o[-1,:2])[1];o=np.vstack([o,p[q+1:]])
    return o
def cut(d,S,own,depots=(),r0=4,**k):
    X=d['dx'],d['dz'];ins=(S[:,0]>X[0]+40)&(S[:,1]>X[1]+40)&(S[:,0]<X[0]+d['nx']*6-40)&(S[:,1]<X[1]+d['nz']*6-40)&(cKDTree(own[:,:2]).query(S[:,:2])[0]>r0)
    e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));out=[]
    for a,b in zip(e[::2],e[1::2]):
        if b-a>25:out.append(dict(x=[round(float(v-X[0]),2) for v in S[a:b,0]],y=[round(float(v),2) for v in S[a:b,2]],z=[round(float(v-X[1]),2) for v in S[a:b,1]],step=5,los=1,depots=[dict(name=n,s=int(i-a)*5,side=sd) for n,i,sd in depots if a<=i<b],**k))
    return out
def second(S,w=3.96):
    t=np.gradient(S[:,:2],axis=0);t/=np.linalg.norm(t,axis=1)[:,None];return np.c_[S[:,:2]+np.c_[t[:,1],-t[:,0]]*w,S[:,2]]
P=join('P1','P2');dz=J('Z1');z=dz['steam'][0];q=z['depots'][0];i=q['s']//5;pa=np.array([z['x'][i]+dz['dx'],z['z'][i]+dz['dz']]);ip=int(cKDTree(P[:,:2]).query(pa)[1])
LA=join('L1','L2','L3');SA=join('S1','S2')
zz=np.array([dz['x'],dz['z']]).T
zs=dz['steam'][1];print('palo alto depot on main',np.hypot(*(P[ip,:2]-pa)),'second track offset',[round(float(v),2) for v in np.hypot(np.array(zs['x'][200:203])-z['x'][200:203],np.array(zs['z'][200:203])-z['z'][200:203])])
new={}
own,d=G('L1');new['L1']=cut(d,SA,own,el=1)
own,d=G('L2');new['L2']=cut(d,P,own)+cut(d,second(P),own,plain=1,second=1)
own,d=G('L3');new['L3']=cut(d,P,own,[('Palo Alto',ip,q['side'])])+cut(d,second(P),own,plain=1,second=1)
for k in('Z1','Z2'):
    e,_=G(k);n=cut(d,e,own,el=1,plain=1);new['L3']+=n
for k in('S1','S2','Z1','Z2'):
    own,d=G(k);new[k]=cut(d,LA,own,el=1)
# the cutoff from Monta Vista to Congress Junction, and Southern Pacific's rails beyond it
CJ,d4=G('L4');s2=J('S2');sp=max((q for q in s2['steam'] if q.get('plain') and not q.get('el') and not q.get('los')),key=lambda q:len(q['x']))
SP=np.load('/tmp/w/net/cjn/sp.npy') if __import__('os').path.exists('/tmp/w/net/cjn/sp.npy') else np.c_[np.array(sp['x'])+s2['dx'],np.array(sp['z'])+s2['dz'],sp['y']];np.save('/tmp/w/net/cjn/sp.npy',SP)
new['L4']=cut(d4,SP,CJ,plain=1)+cut(d4,LA,CJ,el=1)+cut(d4,SA,CJ,el=1)
for k in('L1','L2','S1','S2'):
    own,d=G(k);new[k]+=cut(d,CJ[~((cKDTree(LA[:,:2]).query(CJ[:,:2])[0]<4)|(cKDTree(SA[:,:2]).query(CJ[:,:2])[0]<4))] if 0 else CJ,own,el=1)
own,d=G('S2');rest=cut(d,SP,np.vstack([own,CJ]),plain=1)
for q in rest:q.pop('los')
new['S2']+=[]
for k,n in new.items():
    d=J(k);old=[s for s in d.get('steam',[]) if not s.get('los')]
    if k=='S2':old=[s for s in old if s.get('el') or not s.get('plain')]+rest
    d['steam']=old+n;json.dump(d,open(R+f'line{k}.json','w'),separators=(',',':'));print(k,[(len(s['x']),s.get('el'),s['depots']) for s in n])
# El Camino Real in L3: the sheet's road and the one drawn for the Stanford cars are 48 m apart; it crosses the rails north of Mayfield and joins up
def camino():
    d=J('L3');t=json.load(open(R+'townL3.json'));r=t['roads']
    if t.get('camino'):return
    L=np.c_[d['x'],d['z']];T=np.gradient(L,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];K=cKDTree(L);out=[]
    for q in r:
        p=np.array(q['p']);D,k=K.query(p);l=np.einsum('ij,ij->i',p-L[k],np.c_[T[k,1],-T[k,0]]);s=k*5;on=(abs(l+39)<5)&(D<60)
        if q['k']=='hwy' and np.median(l)>5 and s.max()>9000 and len(p)>200:out.append({**q,'p':p[s<8900].tolist()});continue
        if q['k']=='road' and ((s>8850)&(s<9760)&on).mean()>.6:continue
        out.append(q)
    s=np.arange(8895,9745,5);f=np.clip((s-8900)/360,0,1);f=f*f*(3-2*f);o=9-48*f;k=s//5;p=L[k]+np.c_[T[k,1],-T[k,0]]*o[:,None]
    e=p[-1]+(p[-1]-p[-30])/145*np.arange(5,900,5)[:,None];p=np.vstack([p,e]);ok=(p[:,0]>40)&(p[:,1]<d['nz']*6-60);p=p[ok]
    out.append(dict(k='hwy',w=8.5,p=np.round(p,1).tolist()));t['roads']=out;t['camino']=1;json.dump(t,open(R+'townL3.json','w'),separators=(',',':'));print('camino',len(r),len(out))
camino()

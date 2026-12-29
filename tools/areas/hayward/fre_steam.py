"""The other railroads beside the lines through Fremont: the coast line leaving at Santa Clara, the Dumbarton line of 1910 at Newark, the spur to the
Alvarado sugar mill, the Western Pacific of 1910 and the Niles Canyon and San Jose lines at Niles. Also writes loop_fremont.json parts. After fre_prep."""
import sys;K=sys.argv[1];sys.argv=['x']
import os;LN='nil' if K=='N1' else 'hay' if K=='I1' else 'fre';os.environ['LINE']=LN
from lp_base import *
import lp_parts as Q,railroute as rr
from PIL import Image
from scipy.spatial import cKDTree
R='/work/ride/';W='/tmp/w/net/'
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def rs(P,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
L={l:np.load(f'{W}{l}/line.npz')['S'] for l in('pen','fre','nil','hay')};S=L[LN];y=np.load(f'{W}{LN}/prof.npz')['y'];tr=cKDTree(S)
def off(P,o):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];return P+np.c_[t[:,1],-t[:,0]]*o
O=[]
if K=='F1':
    M=L['pen'];O=[('coast line',M[1066:2100]),('coast line, second',off(M,3.96)[1056:2100])]
if K=='F2':
    N=L['nil'];O=[('Centerville line',N[330:900]),('Dumbarton line',rs(sm(rs(rr.route((-3480,46640),(-4300,46800),(-7000,45000))),9))),
      ('sugar mill spur',rs(sm(rs(np.array([[-6860,54230],[-6890,54420],[-6920,54600],[-6900,54850],[-6830,55050],[-6640,55230],[-6460,55420],[-6360,55700],[-6250,56300]])),25)))]
if K=='N1':
    F=L['fre'];O=[('bay line',F[(27930-1300)//5-200:(27930+1500)//5+400]),('Dumbarton line',rs(sm(rs(rr.route((-3480,46640),(-4300,46800),(-7000,45000))),9))),('Western Pacific',rs(sm(rs(rr.route((-700,52800),(632,51397),(2222,51950),(2742,52334),(3300,53000))),9))),
      ('San Jose line',rs(sm(rs(rr.route((2150,51900),(3500,50000))),9))),('Niles Canyon line',rs(sm(rs(rr.route((1500,52360),(2050,52480),(2600,53050))),9)))]
p=[q for q in Q.P if q[0]==K][0];f=f'{R}line{K}.json';d=json.load(open(f));im=np.asarray(Image.open(f'{R}height{K}.png').convert('RGB')).astype(float);H=(im[...,0]*256+im[...,1])/50-20;o=np.array([d['dx'],d['dz']]);out=[]
def cut(nm,P,Y=None,mn=1.4,**k):
    q=P-o;ds,j=tr.query(P);ins=(q>30).all(1)&(q[:,0]<d['nx']*6-30)&(q[:,1]<d['nz']*6-30)&((ds>mn)|(Y is not None));e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
    for a,b in zip(e[::2],e[1::2]):
        if b-a<14:continue
        g=map_coordinates(H,[q[a:b,1]/6,q[a:b,0]/6],order=1);g=grey_closing(g,25) if len(g)>60 else g;z=gaussian_filter1d(g,9,mode='nearest')+.42
        w=np.clip((ds[a:b]-9)/70,0,1);z=y[j[a:b]]*(1-w)+z*w;z=gaussian_filter1d(z,3,mode='nearest') if Y is None else Y[a:b]
        if Y is None:   # bridges carry them over the creeks: no steeper than 1.2 in a hundred
            up=z.copy();lo=z.copy()
            for i in range(1,len(z)):up[i]=max(up[i],up[i-1]-.06);lo[i]=min(lo[i],lo[i-1]+.06)
            for i in range(len(z)-2,-1,-1):up[i]=max(up[i],up[i+1]-.06);lo[i]=min(lo[i],lo[i+1]+.06)
            z2=gaussian_filter1d(up,6,mode='nearest');near=ds[a:b]<12;z=np.where(near,z,z2) if near.any() else z2
            if near.any():   # meets the line at its own height
                nk=np.flatnonzero(near);c=nk[np.abs(np.arange(len(z))[:,None]-nk).argmin(1)];w=np.clip(np.abs(np.arange(len(z))-c)/60,0,1);z=y[j[a:b][c]]*(1-w)+z2*w;z=np.where(near,y[j[a:b]],z)
        out.append(dict(x=q[a:b,0].round(2).tolist(),y=z.round(2).tolist(),z=q[a:b,1].round(2).tolist(),step=5,depots=[],plain=1,**k));print(K,nm,(b-a)*5,'m nearest',ds[a:b].min().round(1),'at',int(j[a+ds[a:b].argmin()]*5),'steepest',(np.abs(np.gradient(z,5)).max()*100).round(1))
if K=='I1':
    import pickle
    def wpline():
        from scipy.sparse import coo_matrix
        R=pickle.load(open(W+'hay/tnmrail.pkl','rb'));V=[];E=[]
        for r in R:
            q=np.array(r);b=len(V);V+=list(q);E+=[(b+i,b+i+1,np.hypot(*(q[i+1]-q[i]))) for i in range(len(q)-1)]
        V=np.array(V)
        for i,j in cKDTree(V).query_pairs(12):E.append((i,j,np.hypot(*(V[i]-V[j]))+.5))
        E=np.array(E);n=len(V);rr.V=V;rr.G=coo_matrix((E[:,2],(E[:,0].astype(int),E[:,1].astype(int))),shape=(n,n)).tocsr()
        return rs(sm(rs(rr.route((632,51397),(-1600,53500),(-3560,55600),(-4600,56640),(-7820,62156),(-10050,64250),(-10700,64800))),9))
    WPL=wpline();np.save(W+'hay/wp.npy',WPL);q_,j_=tr.query(WPL);k_=int(np.argmin(np.where(np.abs(j_*5-19050)<900,q_,9e9)));print('Western Pacific crosses at',j_[k_]*5,'off',q_[k_].round(1))
    N=L['nil'];O=[('Centerville line',None)]
    O=[]
if K=='F1':k0,k1=3425//5,1057;cut('second track',off(S,3.96)[k0:k1],y[k0:k1],second=1)
if K=='I1':   # the Western Pacific of 1909 crosses above on its own bank; both ends of the bank fall 1 in 100
    P=WPL;q=P-o;ins=(q>30).all(1)&(q[:,0]<d['nx']*6-30)&(q[:,1]<d['nz']*6-30);e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));a,b=max(zip(e[::2],e[1::2]),key=lambda v:v[1]-v[0]);P=P[a:b];k=k_-a
    g=map_coordinates(H,[(P[:,1]-o[1])/6,(P[:,0]-o[0])/6],order=1);z=gaussian_filter1d(grey_closing(g,41),30,mode='nearest')+.5;t_=np.abs(np.arange(len(P))-k)*5.;z=np.maximum(z,y[j_[k_]]+7.4-np.maximum(t_-25,0)*.0095);z=gaussian_filter1d(z,8,mode='nearest')
    for i in range(1,len(z)):z[i]=max(z[i],z[i-1]-.055)
    for i in range(len(z)-2,-1,-1):z[i]=max(z[i],z[i+1]-.055)
    z=gaussian_filter1d(z,6,mode='nearest');out.append(dict(x=(P[:,0]-o[0]).round(2).tolist(),y=z.round(2).tolist(),z=(P[:,1]-o[1]).round(2).tolist(),step=5,depots=[],plain=1,wp09=1));print('WP',len(P)*5,'m, over by',(z[k]-y[j_[k_]]).round(2),'fill max',(z-g).max().round(1),'steepest',(np.abs(np.gradient(z,5)).max()*100).round(2))
for nm,P in O:cut(nm,P)
d['steam']=out;json.dump(d,open(f,'w'),separators=(',',':'))
X=np.c_[d['x'],d['z']][::6];ln=(len(d['x'])-1)*5
part=dict(key=K,base=round(Q.BASE[LN]+p[1],2),len=ln,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[q[0],round(float(e[1]),1),q[2],1 if len(q)>3 else 0] for q,e in zip(p[3],d['stations'])],pts=X.round(1).tolist(),gap=30,size=[os.path.getsize(f'{R}{n}{K}.png') for n in('height','plants','far')])
json.dump(part,open(f'{W}part{K}.json','w'));print(K,ln,part['stations'])

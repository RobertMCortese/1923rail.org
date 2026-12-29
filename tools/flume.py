# The water company's flume: from Jones Dam (creek south of Alma) to Los Gatos Reservoir, on the hillside east of the railroad.
# Run after roads_src.py. Rewrites only the flume in ride/town.json.
import json,math,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import map_coordinates as mc
R='/work/ride/';l=json.load(open(R+'line.json'));T=json.load(open(R+'town.json'));C=l['cell']
I=np.array(Image.open(R+'height.png').convert('RGB')).astype(float);H=(I[...,0]*256+I[...,1])/l['scale']+l['base']
x,z,y=[np.array(l[k]) for k in'xzy'];tk=cKDTree(np.c_[x,z]);cr=np.array(l['creek'],float)[:,[0,2]];ct=cKDTree(cr)
ix=np.argmin(abs(z-7800)+1e4*(np.arange(len(z))*5>6000)+1e4*(np.arange(len(z))*5<4900)) # passes under the rails here
X=np.array([x[ix],z[ix]]);t=np.array([x[ix+3]-x[ix-3],z[ix+3]-z[ix-3]]);t/=np.hypot(*t);n=np.array([-t[1],t[0]]);n=n if n[0]>0 else -n
ky=y[ix]-1.38;PO=np.array([1713,12497.]);EN=np.array([1709,12485.]);yE=float(H[int(PO[1]/C),int(PO[0]/C)])+.6;print('reservoir ground',yE-.6)
ci=np.argmin(np.hypot(cr[:,0]-1405,cr[:,1]-7560));D0=cr[ci];yS=ky+.35
print('crossing rail y',y[ix],'flume',ky,'dam',D0,'creek h',H[int(D0[1]/C),int(D0[0]/C)])
nz,nx=H.shape;gz,gx=np.mgrid[0:nz,0:nx]*C
def solve(a,b,ya,yb,side):
    za,zb=sorted((a[1],b[1]));r0,r1=int(za//C)-20,int(zb//C)+20;s=(slice(r0,r1),slice(100,460));g=np.c_[gx[s].ravel(),gz[s].ravel()];h=H[s]
    pr=np.clip((gz[s]-a[1])/(b[1]-a[1]),0,1);tg=ya+(yb-ya)*pr;dv=h-tg;c=1+np.where(dv>0,np.minimum(dv,60)*.45,np.minimum(-dv,60)*.16)
    d,i=tk.query(g);j=np.clip(i,1,len(x)-2);lat=((x[j+1]-x[j-1])*(g[:,1]-z[j])-(z[j+1]-z[j-1])*(g[:,0]-x[j]));east=(lat*np.sign((x[ix+1]-x[ix-1])*n[1]-(z[ix+1]-z[ix-1])*n[0])>0)
    d=d.reshape(h.shape);east=east.reshape(h.shape);c+=np.where((east!=(side>0))|(d<(11 if side>0 else 7)),300,0)+np.where(d<17,3,0)
    cd=ct.query(g)[0].reshape(h.shape);c+=np.where(cd<(13 if side>0 else 6),60 if side>0 else 6,0)
    for q in T[0]['houses']:c+=np.where(np.hypot(gx[s]-q[0],gz[s]-q[1])<16,40,0)
    rp=np.array([p for r in T[0]['roads'] for p in r['p']]);rq=cKDTree(rp).query(g)[0].reshape(h.shape);c+=np.where(rq<10,np.where(tg-h>5,2,3+np.abs(h-tg-2.0)*45),0) # go under roads in a covered box
    nh,nw=h.shape;ID=np.arange(nh*nw).reshape(nh,nw);I_,J_,V=[],[],[]
    for a_,b_ in((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1)):
        A=(slice(0,nh-a_),slice(max(0,-b_),nw-max(0,b_)));B=(slice(a_,nh),slice(max(0,-b_)+b_,nw-max(0,b_)+b_))
        I_.append(ID[A].ravel());J_.append(ID[B].ravel());V.append(((c[A]+c[B])/2*math.hypot(a_,b_)).ravel())
    G=coo_matrix((np.concatenate(V),(np.concatenate(I_),np.concatenate(J_))),shape=(nh*nw,)*2).tocsr()
    k=lambda p:ID[int(round(p[1]/C))-r0,int(round(p[0]/C))-100];i0,i1=k(a),k(b);pr=dijkstra(G,directed=False,indices=i0,return_predecessors=True)[1];o=[]
    while i1!=i0:o.append(((i1%nw+100)*C,(i1//nw+r0)*C));i1=pr[i1]
    q=np.array([a]+o[::-1][:-1]+[b],float)
    for _ in range(6):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    return q
def even(p,d=5):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];m=max(1,round(s[-1]/d));u=np.linspace(0,s[-1],m+1);return np.c_[np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1])],s[-1]
W_,E_=X-n*13,X+n*13;st=D0+np.array([7,6.])
a=solve(st,W_,yS,ky,-1);b=solve(E_,EN,ky,yE,1);qa,La=even(np.vstack([a,X[None]]));qb,Lb=even(np.vstack([X[None],b]))
q=np.vstack([qa,qb[1:]]);e=int(np.argmax(np.hypot(*(q-PO).T)<12.2)) or len(q)-1;nb=e+1-len(qa);q=q[:e+1];Lb=5.*nb;fy=np.r_[np.linspace(yS,ky,len(qa)),np.linspace(ky,yE,nb+1)[1:]]
gh=mc(H,[q[:,1]/C,q[:,0]/C],order=1);cl=fy-gh;d,i=tk.query(q);print('miles',(La+Lb)/1609.344,'clear',np.percentile(cl,[0,5,50,95,100]).round(1),'min track dist away from crossing',d[np.hypot(*(q-X).T)>20].min().round(1),'rail crossings',int((np.diff(np.flatnonzero(d<4))>1).sum()+1))
for A in(8000,8400,8600,8700,8800,9000,9500,10200,10300,11000):
    k=np.argmin(abs(q[:,1]-A));print(A,'flume x%.0f y%.1f ground %.1f  from track %.0f, above rail %.1f'%(q[k,0],fy[k],gh[k],d[k],fy[k]-y[i[k]]))
rp=[(p,r['k']) for r in T[0]['roads'] for p in r['p']];rt=cKDTree(np.array([p for p,_ in rp]));rd,ri=rt.query(q);last=-99
for k in np.flatnonzero(rd<4.5):
    if k-last>6:print('road crossing',rp[ri[k]][1],q[k].round(),'flume over ground',cl[k].round(1))
    last=k
hs=np.array([h[:2] for h in T[0]['houses']]);hd=cKDTree(q).query(hs)[0];print('houses within 14 m',int((hd<14).sum()))
T[0]['flume']=[[round(u,1),round(v,1),round(w,2)] for(u,v),w in zip(q,fy)];T[0]['flumex']=[round(float(v),2) for v in(*X,*n)];T[0]['dam']=[round(float(v),1) for v in(*D0,yS)]
T[0]['pool']=[*map(float,PO),round(yE,2)]
json.dump(T,open(R+'town.json','w'),separators=(',',':'))

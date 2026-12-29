"""Second half of the line, Laurel tunnel to Santa Cruz: 6 m height grid, smoothed track, creek and river, sea."""
import json,heapq,numpy as np,rasterio
from pyproj import Transformer
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d
from scipy.spatial import cKDTree
from scipy.optimize import isotonic_regression
C=6.0;MI=1609.344;D=json.load(open('/work/project/route/site/route.json'))
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True)
g0=np.round(T.transform(-122.002,37.106))
pts=[];kinds=[]
for s in D['segs']:pts+=s['c']
p=np.array([T.transform(b,a) for a,b in pts]);seg=np.hypot(*np.diff(p,axis=0).T);S0=np.r_[0,np.cumsum(seg)]
A0,A1=9.2*MI,24.62*MI;step=5.
s=np.arange(A0,min(A1,S0[-1]-1),step);P0=np.c_[np.interp(s,S0,p[:,0]),np.interp(s,S0,p[:,1])]
P=np.c_[gaussian_filter1d(P0[:,0],7,mode='nearest'),gaussian_filter1d(P0[:,1],7,mode='nearest')]
lo,hi=P.min(0),P.max(0);ox=np.floor((lo[0]-1100)/600)*600;oz=np.floor((lo[1]-1500)/600)*600;nx=int((hi[0]+1000-ox)//C);nz=int((hi[1]+1000-oz)//C);nx+=nx%2;nz+=nz%2
P=P-[ox,oz];print('grid',nx,nz,'origin',ox,oz,'shift from part 1',ox-g0[0],oz-g0[1],'dev',np.hypot(*(P+[ox,oz]-P0).T).max().round(1))
X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C);la_=T.transform(X+ox,Z+oz,direction='INVERSE');ds=rasterio.open('/tmp/w/dem.tif');dem=ds.read(1);c,r=(~ds.transform)*la_
print('dem margin',c.min(),c.max(),r.min(),r.max(),dem.shape);H=map_coordinates(dem,[r-.5,c-.5],order=1,mode='nearest').astype(float);sea0=H<.6
def spans(k):
    out=[];a=0
    for g in D['segs']:
        q=np.array([T.transform(b,a_) for a_,b in g['c']]);L=np.hypot(*np.diff(q,axis=0).T).sum()
        if g['kind']==k:out.append([a-A0,a+L-A0])
        a+=L
    return [b for b in out if b[1]>0 and b[0]<A1-A0]
n=len(s);u=s-A0;tu=spans('tunnel');br=spans('bridge')
prof=np.array(D['prof']);y=np.interp(s/MI,prof[:,0],prof[:,2])/3.28084;y=gaussian_filter1d(y,24,mode='nearest')
inT=np.zeros(n,bool)
for a,b in tu:inT|=(u>=a)&(u<=b)
inB=np.zeros(n,bool)
for a,b in br:inB|=(u>=a-4)&(u<=b+4)
gr=np.gradient(y,step)*100;hd=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));k=abs(np.gradient(hd,step));print('grade',gr.min().round(2),gr.max().round(2),'min radius',(1/k.max()).round(),'tunnels',np.round(tu).tolist(),'bridges',np.round(br).tolist())
ht=map_coordinates(H,[P[:,1]/C,P[:,0]/C],order=1);d_=(ht-y)[~inT];print('ground minus rail outside tunnels: pct',np.percentile(d_,[0,5,25,50,75,95,100]).round(1))
w=(abs(ht-y)>7)&~inT;idx_=np.flatnonzero(w);print('far off at miles',np.unique(np.round(s[idx_]/MI,1)).tolist())
np.savez('/tmp/w/p2.npz',P=P,y=y,s=s,ht=ht)
json.dump(dict(ox=ox,oz=oz,nx=nx,nz=nz,dx=ox-g0[0],dz=oz-g0[1]),open('p2/frame.json','w'))

rng=np.random.default_rng(4)
tree=cKDTree(P);dist,idx=tree.query(np.c_[X.ravel(),Z.ravel()]);dist=dist.reshape(X.shape);idx=idx.reshape(X.shape);rail=y[idx]
tang=np.gradient(P,axis=0);tang/=np.linalg.norm(tang,axis=1)[:,None]
# long gullies the line jumps: timber trestles where the bed would need a tall bank
low=(y-ht>5.2)&~inT;run=np.flatnonzero(np.diff(np.r_[0,low.astype(int),0]));tr=[]
for a,b in zip(run[::2],run[1::2]):
    if (b-a)*step>=20:tr.append([u[a]-8,u[min(b,n-1)]+8])
br=sorted(br+tr);m=[]
for b in br:
    if m and b[0]<m[-1][1]+25:m[-1][1]=max(m[-1][1],b[1])
    else:m.append([float(b[0]),float(b[1])])
br=[b for b in m if not any(b[0]<t[1]+10 and b[1]>t[0]-10 for t in tu)];print('bridges',np.round(br).tolist())
for a,b in br:inB|=(u>=a-4)&(u<=b+4)
# Zayante Creek and the San Lorenzo River: priority flood up from the mouth
hp0=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True).transform(-122.0118,36.9645);o=[hp0[0]-ox,hp0[1]-oz]
q=3;G_=gaussian_filter(H,1);G_=np.where(sea0,60,G_);h=G_[::q,::q].copy();h[dist[::q,::q]<9]+=6;LV=[(-122.0118,36.9650),(-122.0125,36.9665),(-122.0205,36.9690),(-122.0232,36.9735),(-122.0245,36.9790),(-122.0265,36.9845)];LV=np.array([Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True).transform(*v) for v in LV])-[ox,oz];LV=np.r_[LV,[((500+a_)*6.,(976-b_)*6.) for a_,b_ in[(275,455),(253,392),(238,330),(203,290),(186,245)]]];tt=np.linspace(0,1,400);LL=np.c_[np.interp(tt,np.linspace(0,1,len(LV)),LV[:,0]),np.interp(tt,np.linspace(0,1,len(LV)),LV[:,1])];dl=cKDTree(LL).query(np.c_[X[::q,::q].ravel(),Z[::q,::q].ravel()])[0].reshape(h.shape);h=np.where((dl>120)&(Z[::q,::q]<LV[-1,1])&(Z[::q,::q]>0)&(np.abs(X[::q,::q]-LV[2,0])<2500),h+30,h);nzz,nxx=h.shape;par=-np.ones(h.size,int);seen=np.zeros(h.size,bool);hf=h.ravel();o=int(o[1]/C/q)*nxx+int(o[0]/C/q);hp=[(hf[o],o)];seen[o]=True
kz=np.argmin(abs(s/MI-12.35));goal=np.hypot(X[::q,::q]-P[kz,0],Z[::q,::q]-P[kz,1])<420;goal=np.where(goal.ravel(),hf,1e9);gi=int(np.argmin(goal))
while hp and not seen[gi]:
    v,i=heapq.heappop(hp);a,bx=divmod(i,nxx)
    for dz in(-1,0,1):
        for dx in(-1,0,1):
            uu,w=a+dz,bx+dx
            if 0<=uu<nzz and 0<=w<nxx:
                j=uu*nxx+w
                if not seen[j]:seen[j]=True;par[j]=i;heapq.heappush(hp,(max(v,hf[j]),j))
cr=[];i=gi
while i>=0:a,bx=divmod(i,nxx);cr.append((bx*C*q,a*C*q));i=par[i]
cr=np.array(cr);cr=np.c_[gaussian_filter1d(cr[:,0],2,mode='nearest'),gaussian_filter1d(cr[:,1],2,mode='nearest')]
def even(cr):
    q_=np.r_[0,np.cumsum(np.hypot(*np.diff(cr,axis=0).T))];u_=np.arange(0,q_[-1],6.);return np.c_[np.interp(u_,q_,cr[:,0]),np.interp(u_,q_,cr[:,1])]
cr=even(cr);onb=lambda v:np.any([(v>=a_+3)&(v<=b2-3) for a_,b2 in br],axis=0)
for _ in range(14):
    d1,i1=tree.query(cr);sd=(cr[:,0]-P[i1,0])*tang[i1,1]-(cr[:,1]-P[i1,1])*tang[i1,0];sg=np.where(gaussian_filter1d(sd,5)>=0,1,-1);mv=np.where(onb(u[i1])|inT[i1],0,np.clip(20-sg*sd,0,None)*(d1<20));cr=cr+np.c_[tang[i1,1],-tang[i1,0]]*(sg*mv)[:,None]
    if _<13:cr=np.c_[gaussian_filter1d(cr[:,0],1,mode='nearest'),gaussian_filter1d(cr[:,1],1,mode='nearest')]
cr=even(cr);hc=map_coordinates(H,[cr[:,1]/C,cr[:,0]/C],order=1);cy=isotonic_regression(hc,increasing=False).x-.2
kd,ki=tree.query(cr);nt=(kd<34)&~inT[ki];cy=np.where(nt,np.minimum(cy,y[ki]-3.4),cy);cy=np.minimum.accumulate(cy);cy=gaussian_filter1d(cy,14,mode='nearest');cy=np.minimum(cy,np.where(nt,y[ki]-2.6,1e9));cy=np.maximum(np.minimum.accumulate(cy),.25)
print('creek',len(cr),cy[0].round(1),cy[-1].round(1),'cut max',(hc-cy).max().round(1),'fill max',(cy-hc).max().round(1),'crossings at',np.unique(np.round(u[ki[kd<8]],-1)).tolist())
# river widens below the meeting with Zayante Creek at Felton
kf=np.argmin(np.hypot(*(cr-P[np.argmin(abs(s/MI-17.8))]).T));wide=np.where(np.arange(len(cr))<kf,1.,2.1);wide=gaussian_filter1d(wide,30)
t=np.clip((dist-6.5)/32,0,1);t=t*t*(3-2*t);bed=rail-.75;ok=~inT[idx]&~inB[idx]&(dist<39);H=np.where(ok,bed*(1-t)+H*t,H)
bb=inB[idx]&(dist<14);H=np.where(bb,np.minimum(H,rail-3.2),H)
cd,ci=cKDTree(cr).query(np.c_[X.ravel(),Z.ravel()]);cd=cd.reshape(X.shape);ci=ci.reshape(X.shape);f=wide[ci];cdw=cd/f
protect=np.clip((dist-6.5)/5,0,1);protect=np.where(inB[idx],1,protect);wl=cy[ci]
bed=wl-.75*f+np.clip((cdw-1.8)/6.4,0,1)*(1.15+.75*f);w=np.clip((cdw-8)/14,0,1);w=w*w*(3-2*w)
near=np.where(cdw<8,bed,np.where(H>bed,bed+(H-bed)*w,np.maximum(H,wl+1.15-w*6)));H=np.where(cdw<22,H*(1-protect)+near*protect,H)
hole=np.zeros(H.shape,np.uint8)
for a,b_ in tu:
    for por,sg in((a,1),(b_,-1)):
        if por<20 or por>u[-1]-20:continue
        k0=min(np.searchsorted(u,por),n-1);o=P[k0];d=tang[k0]*sg;along=(X-o[0])*d[0]+(Z-o[1])*d[1];lat=(X-o[0])*d[1]-(Z-o[1])*d[0];deep=min(60,(b_-a)/2)
        z_=(abs(lat)<13)&(along>4)&(along<deep);H=np.where(z_,np.maximum(H,y[k0]+9.5),H)
        fr=(abs(lat)<9)&(along<=4)&(along>-18);H=np.where(fr,y[k0]-.75,H)
        ac=along+C/2*(d[0]+d[1]);lc=lat+C/2*(d[1]-d[0]);hole|=((abs(lc)<6.5)&(ac>-3)&(ac<12)).astype(np.uint8)*255
from scipy.ndimage import label,binary_dilation
lb,_=label(sea0);big=lb==lb[2,int(nx*.62)] if lb[2,int(nx*.62)] else lb==np.argmax(np.bincount(lb[lb>0]))
sd_=gaussian_filter(big.astype(float),3);H=np.where(big,-1.2-4*sd_,H)
# far ground is stored a little coarser so the file stays small
far=(dist>900);Hs=gaussian_filter(H,1.1);v=np.where(far,np.round(Hs*4)/4,H);v=np.where(big,np.round(H*2)/2,v)
q16=np.clip((v+20)*50,0,65535).astype(np.uint16);print('H',H.min().round(1),H.max().round(1),'holes',(hole>0).sum(),'sea',big.mean().round(3))
Image.fromarray(np.dstack([(q16>>8).astype(np.uint8),(q16&255).astype(np.uint8),hole])).save('ride/height2.png',optimize=True)
H=H;json.dump(dict(cell=C,nx=nx,nz=nz,base=-20,scale=50,step=step,s0=round(A0,2),dx=float(ox-g0[0]),dz=float(oz-g0[1]),sea=.1,x=[round(v,2) for v in P[:,0]],z=[round(v,2) for v in P[:,1]],y=[round(v,3) for v in y],
 bridges=[[round(v,1) for v in b] for b in br],tunnels=[[round(max(a,-999),1),round(b,1)] for a,b in tu],stations=[[t_['name'],round(t_['mi']*MI-A0)] for t_ in D['stations'] if t_['mi']>9.3],
 creek=[[round(a,1),round(float(b),2),round(e,1),round(float(w_),2)] for (a,e),b,w_ in zip(cr,cy,wide)]),open('ride/line2.json','w'),separators=(',',':'))
gz,gx=np.gradient(H,C);sh=np.clip(.6+.5*((gx-gz)*.6)/np.sqrt(1+gx**2+gz**2),0,1)*220
im=np.dstack([sh]*3);im[big]=[60,110,180];im[cdw<8]=[40,110,220];im[dist<8]=[214,18,126];im[inB[idx]&(dist<14)]=[30,200,60];im[inT[idx]&(dist<9)]=[255,220,0];im[hole>0]=[255,0,0]
Image.fromarray(im[::-1].astype(np.uint8)).save('/tmp/w/land2f.png');Image.open('/tmp/w/land2f.png').resize((nx//2,nz//2)).save('/tmp/w/land2.png')

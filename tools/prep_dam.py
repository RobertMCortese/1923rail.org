"""Builds the ride's landscape: 6 m height grid, smoothed track, creek. Output in ride/."""
import json,heapq,numpy as np,rasterio
from pyproj import Transformer
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d,binary_dilation,zoom,label
from scipy.spatial import cKDTree
R='/tmp/w/';C=6.0
D=json.load(open(R+'site/route.json'))
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True)
# local frame: metres, x east, z north
ox,oz=T.transform(-122.002,37.106);ox,oz=round(ox),round(oz);nx,nz=1000,2300
X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C)
lo,la=T.transform(X+ox,Z+oz,direction='INVERSE')
ds=rasterio.open(R+'dem.tif');dem=ds.read(1);c,r=(~ds.transform)*(lo,la)
H=map_coordinates(dem,[r-.5,c-.5],order=3).astype(float)
# track polyline with kinds
pts=[];kind=[]
for s in D['segs']:
    for q in s['c']:pts.append(q);kind.append(s['kind'])
p=np.array([T.transform(b,a) for a,b in pts])-[ox,oz]
seg=np.hypot(*np.diff(p,axis=0).T);keep=np.r_[True,seg>.5];
S0=np.r_[0,np.cumsum(seg)]
step=5.0;s=np.arange(0,S0[-1],step)
P0=np.c_[np.interp(s,S0,p[:,0]),np.interp(s,S0,p[:,1])]
P=np.c_[gaussian_filter1d(P0[:,0],7,mode='nearest'),gaussian_filter1d(P0[:,1],7,mode='nearest')]
# feature chainages on the unsmoothed line
def spans(k):
    out=[];a=0
    for g in D['segs']:
        q=np.array([T.transform(b,a_) for a_,b in g['c']]);L=np.hypot(*np.diff(q,axis=0).T).sum()
        if g['kind']==k:out.append([a,a+L])
        a+=L
    return out
prof=np.array(D['prof']);y=np.interp(s/1609.344,prof[:,0],prof[:,2])/3.28084
y=gaussian_filter1d(y,24,mode='nearest')
END=9.12*1609.344
n=int(END/step)
stn=[(q['name'],q['mi']*1609.344) for q in D['stations'] if q['mi']<9]
P,y,s,dev=P[:n],y[:n],s[:n],np.hypot(*(P-P0).T)[:n]
br=[b for b in spans('bridge') if b[1]<END];tu=[b for b in spans('tunnel') if b[1]<END+100]
print('n',n,'max smoothing shift',dev.max().round(1),'bridges',np.round(br),'tunnel',np.round(tu),stn)
g=np.gradient(y,step)*100;print('grade max',abs(g).max().round(2));
hd=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));k=abs(np.gradient(hd,step));print('min radius',1/k.max())
# reservoir and dam: rebuild the valley floor
lvl=np.median(H[(la>37.180)&(la<37.195)&(lo>-121.992)&(lo<-121.985)]);print('lake level',lvl)
flat=(abs(H-lvl)<.6)&(la>37.172)&(la<37.206);lab,m=label(flat);big=lab==np.argmax(np.bincount(lab[lab>0]))
mask=binary_dilation(big,iterations=3)|((la>37.1985)&(la<37.2040)&(lo>-121.9915)&(lo<-121.9862)&(H>140)&(H<lvl+9))
# earthworks that came with the reservoir: the dam with its spillway, the highway causeway, and the arm of the lake cut off behind it
from PIL import ImageDraw
def area(pts):
    q=Image.new('1',(nx,nz));ImageDraw.Draw(q).polygon([(a/C,b/C) for a,b in pts],fill=1);return np.asarray(q)
sz=np.bincount(lab[lab>0]);arms=np.isin(lab,[i for i in range(1,len(sz)) if sz[i]>250])
mask|=binary_dilation(arms,iterations=3)|area([(822,10515),(1135,10500),(1128,10640),(1010,10715),(965,10795),(880,10850),(815,10850)])|area([(545,9890),(800,9890),(850,10150),(860,10470),(690,10470),(640,10250),(560,10250)])|area([(685,10440),(850,10440),(850,10840),(765,10840)])
print('lake cells',big.sum(),'mask',mask.sum())
tree=cKDTree(P);dist,idx=tree.query(np.c_[X.ravel(),Z.ravel()]);dist=dist.reshape(X.shape);idx=idx.reshape(X.shape)
rail=y[idx]
fix=mask&(dist<9);F=H.copy()
tang=np.gradient(P,axis=0);tang/=np.linalg.norm(tang,axis=1)[:,None]
side=(X-P[idx,0])*tang[idx,1]-(Z-P[idx,1])*tang[idx,0]   # + = right of travel (west, going south)
creek=mask&(abs(side-70)<9)&(dist<82)
F[mask]=np.minimum(F[mask],rail[mask]+4)
val=np.where(fix,rail,np.where(creek,rail-9,0));known=fix|creek
import scipy.sparse as sp,scipy.sparse.linalg as sl
un=mask&~known;un[0]=un[-1]=False;id_=-np.ones(H.shape,int);id_[un]=np.arange(un.sum());F[known]=val[known]
zz,xx=np.nonzero(un);b=np.zeros(len(zz));I=[];J=[]
for dz,dx in((1,0),(-1,0),(0,1),(0,-1)):
    q=id_[zz+dz,xx+dx];o=q>=0;I.append(np.nonzero(o)[0]);J.append(q[o]);b[~o]+=F[zz[~o]+dz,xx[~o]+dx]
I=np.concatenate(I);J=np.concatenate(J)
A=sp.diags([4.]*len(zz)).tocsr()-sp.csr_matrix((np.ones(len(I)),(I,J)),shape=(len(zz),)*2)
F[un]=sl.spsolve(A.tocsc(),b);H=F
# creek: priority flood from the north edge, coarse grid
# the old valley floor ran beside the track; open a route through what is left of the modern dam
band=(abs(side-70)<13)&(dist<84)&(Z>Z[mask].min()+60)&(Z<10900);G_=gaussian_filter(H,1);G_=np.where(band,np.minimum(G_,rail-9),G_)
q=2;h=G_[::q,::q];nzz,nxx=h.shape;par=-np.ones(h.size,int);seen=np.zeros(h.size,bool);hp=[]
hf=h.ravel()
# outlet: lowest cell near the first 300 m of track at north edge of map
row=nzz-2;xs=np.arange(nxx);near=abs(xs*C*q-P[0,0])<500;o=row*nxx+xs[near][np.argmin(h[row,near])];heapq.heappush(hp,(hf[o],o));seen[o]=True
while hp:
    v,i=heapq.heappop(hp);a,bx=divmod(i,nxx)
    for dz in(-1,0,1):
        for dx in(-1,0,1):
            u,w=a+dz,bx+dx
            if 0<=u<nzz and 0<=w<nxx:
                j=u*nxx+w
                if not seen[j]:seen[j]=True;par[j]=i;heapq.heappush(hp,(max(v,hf[j]),j))
up=np.array([P[np.searchsorted(s,tu[0][0])][0]+420,P[np.searchsorted(s,tu[0][0])][1]-60])
cand=(np.hypot(X[::q,::q]-up[0],Z[::q,::q]-up[1])<200);i=np.argmin(np.where(cand,h,1e9).ravel());cr=[]
while i>=0:a,bx=divmod(i,nxx);cr.append((bx*C*q,a*C*q));i=par[i]
cr=np.array(cr);cr=np.c_[gaussian_filter1d(cr[:,0],2.5,mode='nearest'),gaussian_filter1d(cr[:,1],2.5,mode='nearest')]
# even 6 m spacing, then a level that only ever falls: a best fit to the valley floor, not a running minimum
q_=np.r_[0,np.cumsum(np.hypot(*np.diff(cr,axis=0).T))];u_=np.arange(0,q_[-1],6.);cr=np.c_[np.interp(u_,q_,cr[:,0]),np.interp(u_,q_,cr[:,1])]
cr=np.c_[gaussian_filter1d(cr[:,0],2,mode='nearest'),gaussian_filter1d(cr[:,1],2,mode='nearest')]
from scipy.optimize import isotonic_regression
hc=map_coordinates(np.where(band,np.minimum(H,rail-9),H),[cr[:,1]/C,cr[:,0]/C],order=1);cy=isotonic_regression(hc,increasing=False).x-.2
kd,ki=cKDTree(P).query(cr);cy=np.where(kd<34,np.minimum(cy,y[ki]-3.4),cy)
cy=np.minimum.accumulate(cy);cy=gaussian_filter1d(cy,14,mode='nearest');cy=np.minimum(cy,np.where(kd<34,y[ki]-2.6,1e9));cy=np.minimum.accumulate(cy)
print('creek',len(cr),cy[0],cy[-1],'cut max',(hc-cy).max().round(1),'fill max',(cy-hc).max().round(1),'steepest',(-np.diff(cy)/6).max().round(3))
# carve track bed
inT=np.zeros(n,bool)
for a,b_ in tu:inT|=(s>=a)&(s<=b_)
inB=np.zeros(n,bool)
for a,b_ in br:inB|=(s>=a-4)&(s<=b_+4)
t=np.clip((dist-6.5)/32,0,1);t=t*t*(3-2*t);bed=rail-.75
ok=~inT[idx]&~inB[idx]&(dist<39)
H=np.where(ok,bed*(1-t)+H*t,H)
bb=inB[idx]&(dist<14);H=np.where(bb,np.minimum(H,rail-3.2),H)
# creek bed
cd,ci=cKDTree(cr).query(np.c_[X.ravel(),Z.ravel()]);cd=cd.reshape(X.shape);ci=ci.reshape(X.shape)
protect=np.clip((dist-6.5)/5,0,1);protect=np.where(inB[idx],1,protect);wl=cy[ci]
bed=wl-.75+np.clip((cd-1.8)/6.4,0,1)*1.9                      # shallow channel, banks just above the water
w=np.clip((cd-8)/14,0,1);w=w*w*(3-2*w)
near=np.where(cd<8,bed,np.where(H>bed,bed+(H-bed)*w,np.maximum(H,wl+1.15-w*6)))
H=np.where(cd<22,H*(1-protect)+near*protect,H)
hole=np.zeros(H.shape,np.uint8)
a,b_=tu[0]
for por,sg in((a,1),(b_,-1)):
    k0=min(np.searchsorted(s,por),n-1);o=P[k0];d=tang[k0]*sg
    along=(X-o[0])*d[0]+(Z-o[1])*d[1];lat=(X-o[0])*d[1]-(Z-o[1])*d[0]
    z_=(abs(lat)<13)&(along>4)&(along<60);H=np.where(z_,np.maximum(H,y[k0]+9.5),H)
    f=(abs(lat)<9)&(along<=4)&(along>-18);H=np.where(f,y[k0]-.75,H)
    ac=along+C/2*(d[0]+d[1]);lc=lat+C/2*(d[1]-d[0]);hole|=((abs(lc)<6.5)&(ac>-3)&(ac<12)).astype(np.uint8)*255
q16=np.clip((H-80)*50,0,65535).astype(np.uint16);print('H',H.min(),H.max(),'holes',(hole>0).sum())
img=np.dstack([(q16>>8).astype(np.uint8),(q16&255).astype(np.uint8),hole]);Image.fromarray(img).save('ride/height.png')
wood=np.clip(gaussian_filter(np.random.default_rng(4).random(H.shape),14),0,1)
json.dump(dict(cell=C,nx=nx,nz=nz,base=80,scale=50,step=step,x=[round(v,2) for v in P[:,0]],z=[round(v,2) for v in P[:,1]],y=[round(v,3) for v in y],
 bridges=[[round(v,1) for v in b] for b in br],tunnel=[round(v,1) for v in tu[0]],stations=[[a,round(b)] for a,b in stn],
 creek=[[round(a,1),round(float(b),2),round(e,1)] for (a,e),b in zip(cr,cy)]),open('ride/line.json','w'),separators=(',',':'))
gz,gx=np.gradient(H,C);sh=np.clip(.55+.5*((gx-gz)*.6+.5)/np.sqrt(1+gx**2+gz**2),0,1)*220
im=np.dstack([sh]*3);im[dist<8]=[214,18,126];im[cd<8]=[40,110,220];im[hole>0]=[255,220,0]
Image.fromarray(im[::-1].astype(np.uint8)).save('/tmp/w/land.png')

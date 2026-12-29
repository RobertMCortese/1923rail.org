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
END=9.75*1609.344  # runs on into the Laurel tunnel, where the second landscape takes over
n=int(END/step)
stn=[(q['name'],q['mi']*1609.344) for q in D['stations'] if q['mi']<9]
P,y,s,dev=P[:n],y[:n],s[:n],np.hypot(*(P-P0).T)[:n]
br=[b for b in spans('bridge') if b[1]<END];tu=[b for b in spans('tunnel') if b[0]<END]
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
# Highway 17 was cut in 1940: take out a strip either side of it, traced from the modern terrain
def near(pts,step=4.):
    p=np.array(pts,float);q=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.arange(0,q[-1],step);p=np.c_[np.interp(u,q,p[:,0]),np.interp(u,q,p[:,1])]
    d_,i_=cKDTree(p).query(np.c_[X.ravel(),Z.ravel()]);return d_.reshape(X.shape),i_.reshape(X.shape),p,u
hw1=[(300+1.5*a,13020-1.5*b) for a,b in[(1000,10),(890,110),(760,210),(660,285),(590,350),(540,385),(515,450),(515,530),(540,640),(550,700),(530,770),(470,840),(435,900),(430,960),(450,1050),(455,1130),(430,1210),(380,1270),(340,1330),(320,1430),(310,1540),(300,1640),(290,1748)]]
hw2=[(300+2*a,9960-2*b) for a,b in[(160,0),(150,100),(150,180),(180,260),(215,320),(260,390),(290,450),(290,520),(275,590),(240,660),(200,730),(160,830),(120,920),(85,1010),(72,1060),(85,1120),(130,1175),(190,1220),(250,1280),(310,1345),(360,1410),(385,1480),(395,1550),(430,1640),(434,1690)]]
hw3=[(2*a,6900-2*b) for a,b in[(570,170),(500,195),(460,220),(440,260),(440,310),(470,345),(510,355),(560,330),(630,315),(670,335),(700,365),(730,410),(770,460),(830,505),(850,545),(860,600),(850,635),(800,675),(730,710),(708,745),(705,790),(725,840),(742,890),(735,945),(700,1000),(650,1045),(605,1095),(605,1145),(630,1185),(690,1215),(740,1245),(750,1290),(738,1350),(725,1400),(725,1450),(745,1510),(765,1570)]]+[(2.1*a,3700-2.1*b) for a,b in[(735,20),(733,130),(745,175),(800,245),(860,310),(910,370),(950,420),(1000,480),(1060,550),(1110,610),(1170,650),(1205,700),(1215,760),(1228,810),(1215,870),(1180,905),(1120,935),(1090,980),(1095,1030),(1130,1085),(1125,1130),(1100,1180),(1110,1225),(1155,1280),(1160,1320),(1120,1380),(1090,1440),(1080,1500),(1065,1570),(1050,1640),(1080,1700),(1150,1755)]]
h3=near(hw3)[0];lakemask=mask.copy();mask|=(near(hw1)[0]<30)|(near(hw2)[0]<42)|(h3<44)|((h3<75)&(Z>2500)&(Z<3250))
print('lake cells',big.sum(),'mask',mask.sum())
tree=cKDTree(P);dist,idx=tree.query(np.c_[X.ravel(),Z.ravel()]);dist=dist.reshape(X.shape);idx=idx.reshape(X.shape)
rail=y[idx]
fix=mask&(dist<9);F=H.copy()
tang=np.gradient(P,axis=0);tang/=np.linalg.norm(tang,axis=1)[:,None]
side=(X-P[idx,0])*tang[idx,1]-(Z-P[idx,1])*tang[idx,0]   # + = right of travel (west, going south)
# read off the 1919 USGS sheet: creek course, side streams and the 600 ft contour on the west terrace
m1=lambda L:[(550+.75*a,10800-.75*b) for a,b in L];m2=lambda L:[(550+.75*a,9800-.75*b) for a,b in L];m3=lambda L:[(900+.85*a,8800-.85*b) for a,b in L]
ck=m1([(490,0),(540,90),(600,180),(630,250),(635,320),(622,420),(635,490),(690,560),(710,610),(700,700),(735,770),(770,840),(775,950),(795,1020),(815,1120),(822,1200),(822,1390)])+m2([(820,130),(810,240),(790,310),(715,400),(680,500),(665,600),(660,720),(675,850),(690,980),(720,1080),(725,1180),(705,1290),(715,1350)])+m3([(300,90),(390,150),(480,230),(525,300),(525,390),(480,470),(425,550),(418,630),(440,740),(455,860),(455,1000),(470,1060),(530,1130),(580,1190),(590,1330),(610,1440),(640,1590),(680,1700),(720,1750),(800,1770),(960,1780)])
_,_,ck,_=near(ck);kd_=cKDTree(P)
for _ in range(3):   # keep the creek clear of the track on its west side, as mapped
    d_,i_=kd_.query(ck);sd_=(ck[:,0]-P[i_,0])*tang[i_,1]-(ck[:,1]-P[i_,1])*tang[i_,0];mv=np.clip(30-sd_,0,None);ck=ck+np.c_[tang[i_,1],-tang[i_,0]]*mv[:,None];ck=np.c_[gaussian_filter1d(ck[:,0],6,mode='nearest'),gaussian_filter1d(ck[:,1],6,mode='nearest')]
ckd,cki=cKDTree(ck).query(np.c_[X.ravel(),Z.ravel()]);ckd=ckd.reshape(X.shape);cki=cki.reshape(X.shape);cklev=y[kd_.query(ck)[1]]-9
creek=mask&(ckd<9)&(Z>7300)&(Z<10790)
F[mask]=np.minimum(F[mask],rail[mask]+4)
val=np.where(fix,rail,np.where(creek,cklev[cki],0));known=fix|creek
from scipy.ndimage import binary_erosion
inner=binary_erosion(lakemask,iterations=6)
def hold(sel,v):
    global known
    sel=sel&inner&~known;val[sel]=(v[sel] if isinstance(v,np.ndarray) else v);known=known|sel
for pts,sl in((m1([(700,735),(640,780),(540,870),(440,920),(330,965),(200,1010),(100,1055),(0,1065)])+[(332,9925),(200,9914)],.035),(m2([(700,385),(620,335),(550,285),(470,250),(390,265),(250,320),(110,380),(40,440)])+[(420,9463),(200,9210)],.035),(m1([(710,640),(800,690),(830,715),(920,715),(1050,730),(1170,750),(1300,770),(1380,740),(1467,670)]),.045)):
    d_,i_,q_,u_=near(pts);v0=cklev[cKDTree(ck).query(q_[0])[1]];hold((d_<5)&(dist>25),np.minimum(v0+sl*u_[i_],lvl-1))
for pts in(m1([(530,250),(480,290),(430,380),(300,430),(200,435)]),m1([(0,1135),(190,1110),(300,1110),(400,1030),(500,965),(560,960),(600,1000),(625,1090),(640,1200),(640,1390)])+m2([(640,100),(600,210),(400,200),(260,170)]),m2([(400,310),(520,310),(585,370),(420,490),(440,590),(490,650),(490,720),(540,760),(540,870),(590,980),(580,1100),(600,1200),(600,1350)]),m3([(430,330),(300,380),(345,450),(320,520),(310,700),(340,820),(335,1000),(320,1100)])):
    d_,_,_,_=near(pts);hold((d_<5)&(ckd>40)&(dist>40),600*.3048)
import scipy.sparse as sp,scipy.sparse.linalg as sl
un=mask&~known;un[0]=un[-1]=False;id_=-np.ones(H.shape,int);id_[un]=np.arange(un.sum());F[known]=val[known]
zz,xx=np.nonzero(un);b=np.zeros(len(zz));I=[];J=[]
for dz,dx in((1,0),(-1,0),(0,1),(0,-1)):
    q=id_[zz+dz,xx+dx];o=q>=0;I.append(np.nonzero(o)[0]);J.append(q[o]);b[~o]+=F[zz[~o]+dz,xx[~o]+dx]
I=np.concatenate(I);J=np.concatenate(J)
A=sp.diags([4.]*len(zz)).tocsr()-sp.csr_matrix((np.ones(len(I)),(I,J)),shape=(len(zz),)*2)
F[un]=sl.spsolve(A.tocsc(),b);H=F
# take the hard creases out of the rebuilt ground, away from the track
for _ in range(3):
    G_=gaussian_filter(H,2.2);w_=gaussian_filter((lakemask&(dist>30)&(ckd>14)).astype(float),1.5);H=H*(1-w_)+G_*w_
# creek: priority flood from the north edge, coarse grid
# the old valley floor ran beside the track; open a route through what is left of the modern dam
band=(ckd<12)&(Z>7300)&(Z<10790);G_=gaussian_filter(H,1);G_=np.where(band,np.minimum(G_,cklev[cki]),G_)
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
# the creek only comes close to the rails where there is a bridge to cross
kt=cKDTree(P);onb=lambda v:np.any([(v>=a_+3)&(v<=b2-3) for a_,b2 in br],axis=0)
for _ in range(12):
    d_,i_=kt.query(cr);sd_=(cr[:,0]-P[i_,0])*tang[i_,1]-(cr[:,1]-P[i_,1])*tang[i_,0];sg=np.where(sd_>=0,1,-1);mv=np.where(onb(s[i_]),0,np.clip(19-np.abs(sd_),0,None)*(d_<19));cr=cr+np.c_[tang[i_,1],-tang[i_,0]]*(sg*mv)[:,None]
    if _<11:cr=np.c_[gaussian_filter1d(cr[:,0],1,mode='nearest'),gaussian_filter1d(cr[:,1],1,mode='nearest')]
hc=map_coordinates(np.where(band,np.minimum(H,cklev[cki]),H),[cr[:,1]/C,cr[:,0]/C],order=1);cy=isotonic_regression(hc,increasing=False).x-.2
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
for por,sg in[(e,g) for a_,b_ in tu for e,g in((a_,1),(b_,-1)) if e<END]:
    k0=min(np.searchsorted(s,por),n-1);o=P[k0];d=tang[k0]*sg
    along=(X-o[0])*d[0]+(Z-o[1])*d[1];lat=(X-o[0])*d[1]-(Z-o[1])*d[0]
    z_=(abs(lat)<13)&(along>4)&(along<60);H=np.where(z_,np.maximum(H,y[k0]+9.5),H)
    f=(abs(lat)<9)&(along<=4)&(along>-18);H=np.where(f,y[k0]-.75,H)
    ac=along+C/2*(d[0]+d[1]);lc=lat+C/2*(d[1]-d[0]);hole|=((abs(lc)<6.5)&(ac>-3)&(ac<12)).astype(np.uint8)*255
q16=np.clip((H-80)*50,0,65535).astype(np.uint16);print('H',H.min(),H.max(),'holes',(hole>0).sum())
img=np.dstack([(q16>>8).astype(np.uint8),(q16&255).astype(np.uint8),hole]);Image.fromarray(img).save('ride/height.png')
wood=np.clip(gaussian_filter(np.random.default_rng(4).random(H.shape),14),0,1)
json.dump(dict(cell=C,nx=nx,nz=nz,base=80,scale=50,step=step,x=[round(v,2) for v in P[:,0]],z=[round(v,2) for v in P[:,1]],y=[round(v,3) for v in y],
 bridges=[[round(v,1) for v in b] for b in br],tunnels=[[round(v,1) for v in b] for b in tu],stations=[[a,round(b)] for a,b in stn],
 creek=[[round(a,1),round(float(b),2),round(e,1)] for (a,e),b in zip(cr,cy)]),open('ride/line.json','w'),separators=(',',':'))
gz,gx=np.gradient(H,C);sh=np.clip(.55+.5*((gx-gz)*.6+.5)/np.sqrt(1+gx**2+gz**2),0,1)*220
im=np.dstack([sh]*3);im[dist<8]=[214,18,126];im[cd<8]=[40,110,220];im[hole>0]=[255,220,0]
Image.fromarray(im[::-1].astype(np.uint8)).save('/tmp/w/land.png')

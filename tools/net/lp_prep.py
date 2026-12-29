"""One landscape of the loop: python3 lp_prep.py KEY. Writes height, track, plants, far hills and town files into ride/."""
import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
from lp_base import *
import pickle,glob
from scipy.spatial import cKDTree
from scipy.ndimage import label,distance_transform_edt,binary_dilation,percentile_filter
from scipy.optimize import isotonic_regression
from skimage.draw import polygon
from PIL import Image,ImageDraw
import lp_parts as Q
K=sys.argv[1];C=6.;key,a0,a1,STN=[p for p in Q.P if p[0]==K][0]
L=np.load(LW+'line.npz');pr=np.load(LW+'prof.npz');m=(L['s']>=a0)&(L['s']<=a1);P,s,y=L['S'][m],L['s'][m],pr['y'][m];u=s-s[0];n=len(s);mg=1050 if K=='9' or K[0] in'CSGMWUBDHTJLOK' else 1300
lo,hi=P.min(0)-mg,P.max(0)+mg;ox,oz=np.floor(lo/60)*60;nx,nz=int((hi[0]-ox)//C),int((hi[1]-oz)//C);nx+=nx%2;nz+=nz%2;P=P-[ox,oz]
X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C);H=height(X+ox,Z+oz);sea0=H<.6;lb,_=label(sea0);cnt=np.bincount(lb.ravel());cnt[0]=0;SEA=(K in'34' or K in('U1','U2','D1','O2','O3','O4')) and cnt.max()>2e4;big=lb==cnt.argmax() if SEA else np.zeros(H.shape,bool)
if K=='U1':   # the yacht harbor was dug in the 1960s: before it a beach closed the lagoon
    hb=(X+ox>40)&(X+ox<360)&(Z+oz>-15850+(200-X-ox)*.35)&(Z+oz<-14700)&(H<2.2);H[hb]=2.2;jt=(X+ox>40)&(X+ox<360)&(Z+oz<-15880+(200-X-ox)*.35);H[jt]=np.minimum(H[jt],np.clip((Z+oz+15960)[jt]*.02,-2,1.6));H=np.where(gaussian_filter((hb|jt).astype(float),2)>.05,gaussian_filter(H,1.5),H);sea0=H<.6;lb,_=label(sea0);cnt=np.bincount(lb.ravel());cnt[0]=0;big=lb==cnt.argmax()
if K in('O3','O4'):   # Monterey's harbor before the breakwater of 1934, the second wharf of 1926 and the marina: open water up to the shore of the 1913 sheet
    from matplotlib.path import Path as MP
    hb=MP(np.array([(10.24,-54.97),(10.95,-54.75),(11.3,-55.6),(11.2,-55.82),(10.75,-55.80),(10.45,-55.745),(10.335,-55.62),(10.285,-55.36),(10.225,-55.05)])*1000).contains_points(np.c_[(X+ox).ravel(),(Z+oz).ravel()]).reshape(X.shape)
    SPq=np.load('/tmp/w/net/mty/line.npz')['S'];SPy=np.load('/tmp/w/net/mty/prof.npz')['y'];SPt=cKDTree(SPq-[ox,oz])
    hb&=(SPt if K=='O4' else cKDTree(P)).query(np.c_[X.ravel(),Z.ravel()])[0].reshape(X.shape)>24;H=np.where(hb,np.minimum(H,-2),H);sm3=gaussian_filter(H,1.2);H=np.where(gaussian_filter(hb.astype(float),2)>.03,sm3,H);sea0=H<.6;lb,_=label(sea0);cnt=np.bincount(lb.ravel());cnt[0]=0;big=lb==cnt.argmax()
if K in('WD','WE'):   # unmake the freeway through the Altamont hills and the landfill beside the summit: the ground on both sides carried across
    from scipy.interpolate import griddata,make_interp_spline
    msk=np.zeros(H.shape,bool)
    for W_,hw_ in(([(25.8,68.23),(26.3,68.43),(27.0,68.62),(27.6,68.70),(28.1,68.64),(28.5,68.40),(28.95,68.32),(29.5,68.50),(30.2,68.95),(30.8,69.20),(31.3,69.42),(31.6,69.75),(31.85,70.05),(32.2,70.20),(33.0,70.33),(34.0,70.43),(35.0,70.68),(36.0,70.90),(36.7,71.0),(37.5,70.98)],88),([(31.7,69.72),(32.0,69.98),(32.5,70.08),(33.5,70.15),(34.3,70.33),(35.0,70.6)],62)):
        W_=np.array(W_)*1000-[ox,oz];c_=np.r_[0,np.cumsum(np.hypot(*np.diff(W_,axis=0).T))];q_=make_interp_spline(c_,W_,k=3)(np.arange(0,c_[-1],15.));msk|=cKDTree(q_).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=hw_)[0].reshape(X.shape)<hw_
    msk|=np.hypot((X+ox-29720)/470,(Z+oz-72080)/520)<1
    msk&=~((cKDTree(P).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=60)[0].reshape(X.shape)<34)&~((X+ox>31950)&(X+ox<32160)&(Z+oz>70010)&(Z+oz<70350)))
    from scipy.ndimage import binary_dilation as bd_
    ed_=bd_(msk,iterations=2)&~msk;e_=np.flatnonzero(ed_.ravel())[::3]
    if len(e_)>50:Hs_=gaussian_filter(H,1.5);G_=griddata(np.c_[X.ravel()[e_],Z.ravel()[e_]],Hs_.ravel()[e_],(X[msk],Z[msk]),'linear');G_=np.where(np.isnan(G_),H[msk],G_);H[msk]=G_;sm_g=gaussian_filter(H,4);w_=gaussian_filter(msk.astype(float),2)*(msk|ed_);H=H*(1-w_)+sm_g*w_
H0=H.copy();H=H if K in('B1','D1') else np.where(big,H,clean(H,C))
if K[0] in'CSMWJLK' or K in('T1','T2','U3'):
    wd=np.full(H.shape,1e3)
    for nm,w,W in pickle.load(open(LW+'streams2.pkl' if os.path.exists(LW+'streams2.pkl') else '/tmp/w/loop/streams2.pkl','rb')):
        W=W-[ox,oz];q,_=cKDTree(W).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=200);wd=np.minimum(wd,np.where(np.isfinite(q),q-w*7.6,1e3).reshape(X.shape))
    f=gaussian_filter(np.minimum(grey_closing(gaussian_filter(H,1),size=(31,31)),H+20),3);g_=np.hypot(*np.gradient(gaussian_filter(H,25),C));w_=np.clip((wd-45)/50,0,1)*np.clip((.05-g_)/.02,0,1)*np.clip((f-H-1.2)/.8,0,1);H=H*(1-w_)+f*w_
if K=='D1':   # the bank over Sandy Flat was thrown up long after 1923: take it away again, by the ground on both sides of it
    i_=np.flatnonzero((s>=6900)&(s<=7140));t_=P[i_[-1]]-P[i_[0]];ln=np.hypot(*t_);t_/=ln;du=(X-P[i_[0]][0])*t_[0]+(Z-P[i_[0]][1])*t_[1];dv=(X-P[i_[0]][0])*t_[1]-(Z-P[i_[0]][1])*t_[0]
    g_=lambda v:map_coordinates(H0,[np.clip((Z+t_[0]*(dv-v))/C,0,nz-1),np.clip((X-t_[1]*(dv-v))/C,0,nx-1)],order=1);f_=np.clip((dv+42)/84,0,1);N_=g_(-42)*(1-f_)+g_(42)*f_;w_=np.clip(du/20,0,1)*np.clip((ln-du)/20,0,1)*(np.abs(dv)<42);H=H*(1-w_)+np.minimum(H,N_)*w_;H0=H.copy()
if K in('KA','KB'):   # the landfill hills beside the bay were heaped up long after 1923
    lx=np.interp((Z+oz).ravel(),L['S'][:,1],L['S'][:,0]).reshape(X.shape);o_=grey_opening(gaussian_filter(H,2)[::4,::4],size=(61,61));o_=np.kron(o_,np.ones((4,4)))[:H.shape[0],:H.shape[1]];o_=gaussian_filter(np.pad(o_,((0,H.shape[0]-o_.shape[0]),(0,H.shape[1]-o_.shape[1])),'edge'),20);w_=np.clip((lx-300-X-ox)/150,0,1)*np.clip((H-o_-1.5)/1.5,0,1);H=H*(1-w_)+np.minimum(H,o_)*w_;H0=H.copy()
if K in('WB','WC'):   # the gravel pits of the Livermore Valley were dug later: back up to the old floor, which the rails follow
    d_,i_=cKDTree(P).query(np.c_[X.ravel(),Z.ravel()]);f_=y[i_].reshape(X.shape)-1.1+gaussian_filter(np.sin(X/310)+np.sin(Z/270),9)*.25;w_=np.clip((wd-30)/40,0,1)*np.clip((X+ox-10300)/500,0,1)*np.clip((Z+oz-61000)/300,0,1);H=np.where(H<f_-1.2,H*(1-w_)+f_*w_,H);H=np.where(w_>0,gaussian_filter(H,1.5),H);H0=H.copy()
br=[[b[0]-s[0],b[1]-s[0]] for b in pr['br'] if b[1]>s[0] and b[0]<s[-1]];inB=np.zeros(n,bool)
for a,b in br:inB|=(u>=a-4)&(u<=b+4)
tree=cKDTree(P);dist,idx=tree.query(np.c_[X.ravel(),Z.ravel()]);dist=dist.reshape(X.shape).astype(np.float32);idx=idx.reshape(X.shape);rail=y[idx]
if K=='O4':sd4,si4=(v.reshape(X.shape) for v in SPt.query(np.c_[X.ravel(),Z.ravel()]));big=big&(sd4>15)
if K=='O3':big=big&(dist>15)   # the rails keep a bank of their own along the rocks
if K=='5' or K=='6': # the great quarry at Logan was a small cut in 1919: carry the hill back over it, after the 1917 contours
    from scipy.interpolate import griddata
    cx,cz=34450-ox,-22450-oz;r=np.hypot((X-cx)/1250,(Z-cz)/760);inn=(r<1)&(dist>70);edge=(r>=1)&(r<1.25)
    if inn.any() and edge.sum()>50:
        e=np.flatnonzero(edge.ravel())[::37];pts=np.r_[np.c_[X.ravel()[e],Z.ravel()[e]],[[33420-ox,-22080-oz],[33900-ox,-22300-oz],[34300-ox,-22400-oz],[33600-ox,-21800-oz]]];v=np.r_[H.ravel()[e],[149,118,112,112]]
        G=griddata(pts,v,(X[inn],Z[inn]),'linear');G=np.where(np.isnan(G),H[inn],G);w=np.clip((1-r[inn])*5,0,1)*np.clip((dist[inn]-70)/60,0,1);H[inn]=H[inn]*(1-w)+np.maximum(H[inn],G)*w;H=np.where(binary_dilation(inn,iterations=4),gaussian_filter(H,3),H)
STREET={'CA':[(0,3400)],'CI':[(3950,7500)],'CK':[(0,7245)],'CJ':[(1950,3865)],'C1':[(0,5520),(9700,10190)],'C2':[(1400,1890),(10600,12315)],'S1':[(0,5250)],'S2':[(9700,10240)],'S3':[(380,1000),(6100,7165)],'G1':[(0,420)],'T1':[(0,3930)],'T2':[(0,430)],'L3':[(9100,10025)],'U1':[(0,5330),(6240,7165),(10430,10995)]}.get(K,[(-50,1e6)] if K[0]=='J' or K in('U2','U3','O4') else [])   # a street lies level with the rails from kerb to kerb
sw=np.zeros(n)
for a_,b_ in STREET:sw=np.maximum(sw,np.clip(np.minimum(u-a_+12,b_+12-u)/12,0,1))
sw=np.where(inB,0,sw)[idx];w0=6.5+8.5*sw;t=np.clip((dist-w0)/32,0,1);t=t*t*(3-2*t);TN=[[float(b[0]-s[0]),float(b[1]-s[0])] for b in (pr['tun'] if 'tun' in pr.files else []) if b[1]>s[0] and b[0]<s[-1]];inT=np.zeros(n,bool)
for a,b in TN:inT|=(u>=a+4)&(u<=b-4)
ok=~inB[idx]&~inT[idx]&(dist<39+8.5*sw);H=np.where(ok,(rail-.75+.6*sw)*(1-t)+H*t,H);H=np.where(inB[idx]&(dist<14),np.minimum(H,rail-3.0),H)
if K=='O4':t_=np.clip((sd4-5.5)/14,0,1);t_=t_*t_*(3-2*t_);r_=SPy[si4]-.75;w_=(1-t_)*np.clip((dist-7.5)/4,0,1);H=np.where(sd4<20,r_*w_+H*(1-w_),H)   # the railroad's own bed beside the streetcar
protect=np.where(inB[idx],1,np.clip((dist-6.5)/5,0,1))
ST=[];wetd=np.full(H.shape,99.,np.float32)
for nm,w,W in pickle.load(open(LW+'streams2.pkl' if os.path.exists(LW+'streams2.pkl') else '/tmp/w/loop/streams2.pkl','rb')):
    W=W-[ox,oz];ins=(W[:,0]>18)&(W[:,1]>18)&(W[:,0]<(nx-4)*C)&(W[:,1]<(nz-4)*C);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
    for a,b in zip(r[::2],r[1::2]):
        if b-a<12:continue
        c=W[a:b];d,_=tree.query(c)
        if d.min()>1500:continue
        G=np.stack([map_coordinates(H0,[(c[:,1]+q)/C,(c[:,0]+p)/C],order=1,mode='nearest') for p,q in((0,0),(9,0),(-9,0),(0,9),(0,-9))]).min(0);wy=isotonic_regression(gaussian_filter1d(G,3,mode='nearest'),increasing=True).x
        dd,ii=tree.query(c);under=(dd<30);wy=np.where(under,np.minimum(wy,y[ii]-3.2),wy);wy=np.minimum.accumulate(wy[::-1])[::-1];wy=gaussian_filter1d(wy,6,mode='nearest')-.15
        if SEA:wy=np.maximum(wy,.22)
        if nm in('Woods Lagoon','Schwans Lagoon','Corcoran Lagoon'):wy=np.where(np.arange(len(c))*8<1050,.35,wy)
        cd,ci=cKDTree(c).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=w*7.6+60);cd=cd.reshape(X.shape);good=np.isfinite(cd);ci=np.where(good.ravel(),ci,0).reshape(X.shape);e=np.where(good,cd-w*7.6,99.)  # metres outside the water's edge
        wl=wy[ci];bed=wl-np.clip(-e/6,.12,1.6)-.25;bank=wl+.35+np.clip(e,0,99)*.42
        H2=np.where(e<0,np.minimum(H,bed) if 0 else bed,np.where(H>bank,bank+(H-bank)*np.clip((e-3)/16,0,1)**1.5,np.maximum(H,np.where(e<14,wl+.35-(e-6).clip(0)*.05,-99))));z=good&(e<22);H=np.where(z,H*(1-protect)+H2*protect,H);wetd=np.minimum(wetd,e)
        ST.append(dict(name=nm,w=w,p=[[round(float(p),1),round(float(q),2),round(float(r_),1),w] for (p,r_),q in zip(c,wy)]))
sd=gaussian_filter(big.astype(float),3);H=np.where(big&(wetd>4),-1.2-4*sd,H)
LK=[]
for nm,cx,cz,rx,rz in(*((('The Lagoon',2.95,48.95,185,430),('Tule Pond',1.88,50.23,50,140)) if K=='KC' else ()),*((('Nearys Lagoon',-2.46,-15.74,80,150),) if K=='U2' else ()),*((('Warner Lake',23.33,-24.74,275,70),('Marina pond',17.92,-45.97,130,80),('Locke Pond',18.27,-45.82,105,120),('Beach pond',18.42,-45.36,60,60),('Lapis pond',18.95,-43.82,70,45),('Hotel lake',12.32,-56.08,110,75)) if K[0]=='O' else ()),('Soda Lake',35.26,-21.5,230,260),('Laguna Seca',22.55,12.05,190,520),('Airline pond',58.52,-32.42,215,95),('Tres Pinos pond',59.15,-33.12,165,85)):
    x,z=cx*1000-ox,cz*1000-oz
    if not(300<x<(nx-60)*C and 300<z<(nz-60)*C):continue
    r=np.hypot((X-x)/rx,(Z-z)/rz)*(1+.12*np.sin(np.arctan2(Z-z,X-x)*3+1));lv=np.percentile(H[r<1.2],12);H=np.where(r<1,np.minimum(H,lv-.9*np.clip((1-r)*5,0,1)),H);k=(r>=1)&(r<1.5);H=np.where(k,np.maximum(H,lv+(r-1)*1.2),H);wetd=np.where(r<1,-5,np.minimum(wetd,np.where(r<1.5,(r-1)*rx,99)));LK.append([round(x),round(z),round(float(lv-.12),2),rx,rz])
far=dist>700;v=np.where(far,np.round(gaussian_filter(H,1.)*4)/4,np.round(H*20)/20);v=np.where(dist<60,H,v);v=np.where(big,np.round(H*2)/2,v);q16=np.clip((v+20)*50,0,65535).astype(np.uint16)
Image.fromarray(np.dstack([(q16>>8).astype(np.uint8),(q16&255).astype(np.uint8),np.zeros(H.shape,np.uint8)])).save(f'ride/height{K}.png',compress_level=9)
# ---- plants. The survey's own woodland tint for the Morgan Hill sheet, California's vegetation map elsewhere, farmland on the valley floor
SV=2;pc,pnx,pnz=12,nx//2,nz//2;im=Image.new('L',(pnx,pnz),255);ht=Image.new('L',im.size,0);cv=Image.new('L',im.size,0);dr=[ImageDraw.Draw(i) for i in(im,ht,cv)]
src=open('prep_veg2.py').read();exec(src[src.index('def cls'):src.index('im=Image.new')])
bx=(ox+OX,oz+OZ,ox+OX+nx*C,oz+OZ+nz*C);nf=0
for f in glob.glob(os.environ.get('VEG','/tmp/w/loop/veg')+'/g*.json'):
    for x in json.load(open(f)).get('features',[]):
        if 'rings' not in x.get('geometry',{}):continue
        g0=x['geometry']['rings'][0];xs=[p[0] for p in g0];zs=[p[1] for p in g0]
        if max(xs)<bx[0] or min(xs)>bx[2] or max(zs)<bx[1] or min(zs)>bx[3]:continue
        at=x['attributes'];k=cls(at['MAP_CLASS'])
        if k is None:continue
        nf+=1;h_=int(np.clip(at['STAND_HT_MN'] or 0,0,250));c_=int(np.clip(at['ABS_COVER'] or 0,0,100))
        for g in x['geometry']['rings']:
            if sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(g,g[1:]))>0:continue
            q=[((p[0]-bx[0])/pc,(p[1]-bx[1])/pc) for p in g]
            for dd,val in zip(dr,(k,h_,c_)):dd.polygon(q,fill=val)
A,HT,CV=(np.array(i) for i in(im,ht,cv));known=A!=255
Hs=gaussian_filter(H,2)[::2,::2][:pnz,:pnx];gz,gx=np.gradient(Hs,12);sl=np.hypot(gx,gz);dV=dist[::2,::2][:pnz,:pnx];wV=wetd[::2,::2][:pnz,:pnx];bV=big[::2,::2][:pnz,:pnx];XV=X[::2,::2][:pnz,:pnx]+ox;ZV=Z[::2,::2][:pnz,:pnx]+oz;rel=Hs-gaussian_filter(Hs,28)
if known.any():
    e,i=distance_transform_edt(~known,return_indices=True);fill=~known&(e<(999 if K=='B1' else 9));A=np.where(fill,A[i[0],i[1]],A);HT=np.where(fill,HT[i[0],i[1]],HT);CV=np.where(fill,CV[i[0],i[1]],CV);known|=fill
rs=np.random.default_rng(5);nz_=gaussian_filter(rs.random(A.shape),14);nz_=(nz_-nz_.mean())/nz_.std()
north=gz/np.maximum(sl,.02)   # ground that falls to the north holds shade and trees
gs=np.where((north<-.25)&(sl>.16)&(nz_>-.6),5,np.where((sl>.3)&(nz_>.7),1,0));A=np.where(known,A,gs);HT=np.where(known,HT,np.where(gs==5,32,2));CV=np.where(known,CV,np.where(gs==5,62,20))
flat=gaussian_filter((sl<.055).astype(float),3)>.6;A=np.where(flat&~bV&(K!='B1'),12,A)
if K=='B1':   # clearings: the flat east of the river at Felton and the old mill meadow at Phillipshurst
    md=(np.hypot((XV+5950)/330,(ZV+5480)/420)+nz_*.12<1)|(np.hypot((XV+8420)/300,(ZV+420)/170)+nz_*.12<1);A=np.where(md&(sl<.12),0,A);CV=np.where(md&(sl<.12),4,CV)
coast=SEA&(distance_transform_edt(~bV)*12<260)&~bV;A=np.where(coast&(A!=5),17,A)
marsh=np.zeros(A.shape,bool)
for cx,cz,rx,rz in((17.6,-23.1,170,420),(18.95,-22.6,260,150),(40.3,-18.1,190,420),(22.7,11.7,560,1250),(40.45,-10.25,420,260),(41.7,-12.4,420,700),(2.95,48.95,330,620),(-2.45,-15.95,330,260),(17.68,-22.0,70,900),(.95,-14.75,90,260)):
    marsh|=np.hypot((XV-cx*1000)/rx,(ZV-cz*1000)/rz)+nz_*.09<1
if K=='D1':A=np.where((A==1)&(ZV+XV*.42<-20600)&(sl<.09),12,A)
A=np.where(marsh&flat&~bV,13,A);A=np.where((wV<26+nz_*8)&(wV>-2)&~bV&(A!=17),14,A);A=np.where(bV,0,A);CV=np.where(bV,0,CV);CV=np.where(A>=12,60,CV)
if K=='U1':   # bare sand below the Casino and along Twin Lakes beach
    zl=np.interp(XV,[-1780,-1757,-1663,-1573,-1482,-1387,-1289,-1093,-900,-780],[-15870,-15879,-15848,-15804,-15762,-15730,-15713,-15683,-15650,-15590]);sand=((XV>-1790)&(XV<-790)&(ZV<zl-19)|(XV>40)&(XV<720)&(ZV<-15760-(XV-130)*.518+45))&(Hs<8)
    A=np.where(sand&~bV,0,A);HT=np.where(sand,2,HT);CV=np.where(sand,0,CV)
if K in('KA','KB','KC'):   # grazed hills behind Milpitas, Warm Springs and Irvington: grass, oaks and bays only in the gullies and on north slopes
    sm_=(Hs<2.3)&~bV&(A!=14);A=np.where(sm_,13,A);HT=np.where(sm_,2,HT);CV=np.where(sm_,14,CV)   # salt marsh toward the bay
    hl=~flat&~bV&(A!=14)&(A!=13)&(wV>0);q=np.where((nz_>1.05)&(north<-.1)&(sl>.12),5,0);A=np.where(hl,q,A);HT=np.where(hl,np.where(q==5,28,2),HT);CV=np.where(hl,np.where(q==5,52,6),CV)
if K in('WA','WB','WC'):   # by rule, after the National Register papers on Niles Canyon: oak and bay woodland on north slopes, grass on south ones, buckeye, cottonwood and sycamore by the water
    hl=~flat&~bV&(A!=14)&(wV>0);wood=(north<-.12+nz_*.12)&(sl>.10)|(rel<-7)&(sl>.12)&(nz_>-.3);sc=~wood&(nz_>.9)&(sl>.1);east=np.clip((XV-9000)/7000,0,1);wood&=nz_>-1.6+2.3*east
    A=np.where(hl,np.where(wood,5,np.where(sc,1,0)),A);HT=np.where(hl,np.where(wood,34,3),HT);CV=np.where(hl,np.where(wood,66-24*east,np.where(sc,30,7)),CV)
    A=np.where((wV<46+nz_*14)&(wV>-2)&~bV&(sl<.5)&(ZV<57500),14,A);CV=np.where(A==14,62,CV)
if K in('WD','WE','WF','WG','WH','WI'):   # by rule: the Altamont hills are bare grass, oaks only in a few north gullies; willows, cottonwoods and valley oaks keep to the rivers and sloughs
    hl=~flat&~bV&(wV>0);wood=(north<-.25)&(rel<-4)&(sl>.14)&(nz_>1.5);A=np.where(hl,np.where(wood,5,0),A);HT=np.where(hl,np.where(wood,26,2),HT);CV=np.where(hl,np.where(wood,40,5),CV)
    if K in('WD','WE'):dr=(wV<30)&(nz_<1.1)&(XV>21500);A=np.where(dr&(A==14),0,A);HT=np.where(dr&(A==0),2,HT)
    if K in('WH','WI'):rv=(wV<np.minimum(58+nz_*26,88))&(wV>-2)&~bV;A=np.where(rv&(nz_>-.7),14,A);CV=np.where(A==14,60,CV);HT=np.where(A==14,38,HT)
if K[0]=='O':   # no vegetation survey is published for this stretch: by rule, after the old sheets and what grows there
    XT,ZT=XV,ZV;XV=XV+nz_*110+60*np.sin(ZV/170);ZV=ZV+nz_*110+60*np.sin(XT/190)
    sd_=distance_transform_edt(~bV)*12 if SEA else np.full(A.shape,9e3);dry=~bV&(A!=14)&(wV>0)
    m=dry&(Hs<2.4)&(ZV>-36800)&(sl<.05);A=np.where(m,13,A);HT=np.where(m,2,HT);CV=np.where(m,14,CV)          # salt marsh along the sloughs
    hills=(K=='O1')&dry&~flat;A=np.where(hills&(nz_>.35)&(north<-.05),5,np.where(hills&(nz_>1.1),1,A))
    dune=dry&(ZV<-42300)&(XV>11700);q=np.where(nz_>.95,5,np.where(nz_>-.45,1,0));q=np.where((sd_<900)&(q==5),1,q);A=np.where(dune,q,A);HT=np.where(dune,np.where(q==5,16,4),HT);CV=np.where(dune,np.where(q==1,46,30),CV)
    far_field=dry&(ZV<-42300)&(ZV>-46800)&(sd_>1500)&flat&(nz_<.2);A=np.where(far_field,12,A)
    pen=dry&(XV<12900)&(ZV<-52300);wood=pen&((XV<7350)|(Hs>62)|(ZV<-56900)&(Hs>30));q=np.where(wood,np.where((XV<6900)&(sd_<420),17,3),19);A=np.where(pen,q,A);HT=np.where(pen&(q==3),70,HT);CV=np.where(pen,np.where(q==3,60,30),CV)
    hot=dry&(np.hypot((XV-12050)/620,(ZV+56350)/430)<1);A=np.where(hot,19,A)
    XV,ZV=XT,ZT
    sand=dry&(sd_<np.where(XV>11700,75+30*nz_,16))&(Hs<16);scr=dry&~sand&(sd_<380)&(XV>11700);A=np.where(scr,17,A);A=np.where(sand,0,A);HT=np.where(sand,2,HT);CV=np.where(sand,0,CV)
if os.environ['LINE']=='cct':   # by rule: valley oaks, cottonwoods, willows and sycamores along the rivers, wide on the Mokelumne, Dry Creek and Cosumnes; grass with a few oaks on the swales about Wilton
    hl=~flat&~bV&(wV>0);A=np.where(hl,0,A);HT=np.where(hl,2,HT);CV=np.where(hl,6,CV);rv=(wV<np.minimum(60+nz_*28,92))&(wV>-2)&~bV&((s[idx]>8000).reshape(H.shape)[::2,::2][:pnz,:pnx]);A=np.where(rv&(nz_>-.8),14,A);CV=np.where(A==14,62,CV);HT=np.where(A==14,44,HT)
Image.fromarray(np.dstack([A*10,HT,CV]).astype(np.uint8)).save(f'ride/plants{K}.png',compress_level=9)
FW,FH=int((nx*C+18000)//60)+2,int((nz*C+18000)//60)+2;FX,FZ=np.meshgrid(-9000+np.arange(FW)*60.,-9000+np.arange(FH)*60.);a_,tf=dem();sm=globals().setdefault('sm_',gaussian_filter(a_,3));lo_,la_=T.transform(FX+ox+OX,FZ+oz+OZ,direction='INVERSE');c_,r_=tf*(lo_,la_);hf=map_coordinates(sm,[r_-.5,c_-.5],order=1,mode='nearest');q=np.clip((hf+10)*50,0,65535).astype(np.uint16);Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save(f'ride/far{K}.png',compress_level=9)
stn=[[q[0],int(round(q[1]-s[0]))] for q in STN]
json.dump(dict(cell=C,nx=nx,nz=nz,base=-20,scale=50,step=5.,s0=float(s[0]),dx=float(ox),dz=float(oz),**({'sea':.1} if SEA else {}),x=[round(float(v),2) for v in P[:,0]],z=[round(float(v),2) for v in P[:,1]],y=[round(float(v),3) for v in y],bridges=[[round(float(v),1) for v in b] for b in br],tunnels=TN,stations=stn,creek=[],streams=ST,lakes=LK),open(f'ride/line{K}.json','w'),separators=(',',':'))
# ---- roads and houses
R,HO=pickle.load(open(LW+'roads.pkl','rb'));RO=[]
sea_d=distance_transform_edt(~big) if SEA else None
for k,w,p in R:
    p=p-[ox,oz];ins=(p[:,0]>40)&(p[:,1]>40)&(p[:,0]<(nx-8)*C)&(p[:,1]<(nz-8)*C);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
    for a,b in zip(r[::2],r[1::2]):
        q=p[a:b]
        if len(q)<4:continue
        d,_=tree.query(q);lim=1250 if k!='street' else 950
        if d.min()>lim:continue
        q=np.c_[gaussian_filter1d(q[:,0],1,mode='nearest'),gaussian_filter1d(q[:,1],1,mode='nearest')];
        if SEA:
            f=big[np.clip((q[:,1]/C).round().astype(int),0,nz-1),np.clip((q[:,0]/C).round().astype(int),0,nx-1)];f|=height(q[:,0]+ox,q[:,1]+oz)<1.
            if f.mean()>.12:
                if (~f).sum()<14:continue
                r2=np.flatnonzero(np.diff(np.r_[0,(~f).astype(int),0]));j=np.argmax(r2[1::2]-r2[::2]);q=q[r2[2*j]:r2[2*j+1]]
                if len(q)<14 or sea_d[int(np.clip(q[len(q)//2,1]/C,0,nz-1)),int(np.clip(q[len(q)//2,0]/C,0,nx-1))]<14:continue
        if K in('3','U1') and np.median(q[:,0])+ox<120:continue
        RO.append(dict(k=k,w=w,p=[[round(float(e),1),round(float(f),1)] for e,f in q]))
if K=='D1':RO=[r for r in RO if np.median([p[0] for p in r['p']])+ox<-3950]
if K in('U1','D1'):
    import sc_streets;r_,h_=sc_streets.build()
    for q in r_:
        q=q-[ox,oz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,0]<(nx-8)*C)&(q[:,1]<(nz-8)*C)
        if ok.sum()>3 and tree.query(q[ok])[0].min()<1000:RO.append(dict(k='street',w=8.5,p=q[ok].round(1).tolist()))
    HO=HO[(HO[:,0]>120) if K=='U1' else (HO[:,0]<-3950)];HO=np.vstack([HO[:,:2],h_])
if K in('U2','U3'):
    import scc_town;RO,HO=scc_town.build(K,ox,oz,nx*C,nz*C,R,P+[ox,oz])
if K[0]=='L':
    import los_town;RO,HO=los_town.build(K,ox,oz,nx*C,nz*C,R,HO,P+[ox,oz])
if K[0]=='O':
    import mt_town;RO,HO=mt_town.build(K,ox,oz,nx*C,nz*C,R,HO,P+[ox,oz])
if K=='3': # Santa Cruz itself was already read for the mountain line
    t2=json.load(open('ride/town.json'))[1]
    for r in t2['roads']:
        q=np.array(r['p'],float)+[-6676-ox,-16897-oz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,1]<(nz-8)*C)&(q[:,0]+ox<330);r2=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r2[::2],r2[1::2]):
            if b-a>3 and tree.query(q[a:b])[0].min()<1100:RO.append({**r,'p':q[a:b].round(1).tolist()})
    HO=HO[HO[:,0]>120];HO=np.vstack([HO[:,:2],[[x-6676,z-16897] for x,z,*_ in t2['houses'] if x-6676<=120]])
EX={}
if K in('KA','KB','KC'):RO=[r for r in RO if np.median(height(np.array(r['p'])[:,0]+ox,np.array(r['p'])[:,1]+oz))>2.6]   # the hatching of the marsh was read as roads
if K in('KA','KB','KC'):RO=[r for r in RO if not(38200<np.median(np.array(r['p'])[:,1])+oz<40700 and np.median(np.array(r['p'])[:,0])+ox<6320)]
if K in('10','C2','S3'): # Los Gatos as drawn for the mountain line
    t2=json.load(open('ride/town.json'))[0];RO=[r for r in RO if np.median([p[1] for p in r['p']])+oz>13300]
    for r in t2['roads']:
        q=np.array(r['p'],float)-[ox,oz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,1]+oz<13420);r2=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r2[::2],r2[1::2]):
            if b-a>3 and tree.query(q[a:b])[0].min()<1100:RO.append({**r,'p':q[a:b].round(1).tolist()})
    HO=HO[HO[:,1]>13330];HO=np.vstack([HO[:,:2],[[x,z] for x,z,*_ in t2['houses'] if z<=13330]])
    fl=np.array(t2['flume']);fl=fl[fl[:,1]>oz+60];EX=dict(flume=[[round(a-ox,1),round(b-oz,1),round(c,2)] for a,b,c in fl],pool=[t2['pool'][0]-ox,t2['pool'][1]-oz,t2['pool'][2]])
h=HO[:,:2]-[ox,oz];d,_=tree.query(h);far_=700 if K in('9','10') or K[0] in'CSGMWUBDHL' else 800 if K in('KA','KB','KC') else 950;h=h[d<far_];
if SEA:h=h[map_coordinates(H,[h[:,1]/C,h[:,0]/C],order=1)>1.8]
if K=='D1':h=h[(h[:,0]+ox>-3950)|((np.abs(np.sin(h[:,0]*12.9898+h[:,1]*78.233)*43758.5453)%1)<.6)]
if K=='B1':h=h[(np.abs(np.sin(h[:,0]*12.9898+h[:,1]*78.233)*43758.5453)%1)<.5]   # the sheet shows 1955 and later: about half the houses, a guess for 1923
HL=[[round(float(a)),round(float(b)),12] for a,b in h]
json.dump(dict(roads=RO,houses=HL,**EX),open(f'ride/town{K}.json','w'),separators=(',',':'))
sh=np.clip(.6+.5*((np.gradient(H,C)[1]-np.gradient(H,C)[0])*.6),0,1)*220;o=np.dstack([sh]*3);pal={12:(200,190,110),13:(90,150,120),14:(60,140,60),5:(70,100,50),1:(130,130,80),2:(20,70,40),3:(40,100,70),17:(180,180,140),19:(80,130,80)};AA=np.kron(A,np.ones((2,2),int))[:nz,:nx]
AA=np.pad(AA,((0,nz-AA.shape[0]),(0,nx-AA.shape[1])),'edge')
for k,c in pal.items():o[AA==k]=o[AA==k]*.55+np.array(c)*.45
o[wetd<0]=[40,110,220];o[big]=[60,110,180];o[dist<7]=[214,18,126];o[inB[idx]&(dist<14)]=[255,0,0];I=Image.fromarray(o[::-1].astype(np.uint8));g=ImageDraw.Draw(I)
for r in RO:g.line([(p/C,nz-q/C) for p,q in r['p']],fill=(60,40,20) if r['k']!='street' else (120,60,20),width=1)
for a,b,_ in HL:g.point((a/C,nz-b/C),fill=(255,255,255))
for q in stn:p=P[min(n-1,int(q[1]/5))];g.ellipse([p[0]/C-5,nz-p[1]/C-5,p[0]/C+5,nz-p[1]/C+5],outline=(255,255,0));g.text((p[0]/C+7,nz-p[1]/C),q[0],fill=(255,255,0))
I.save(f'{LW}land{K}.png')
print(K,'grid',nx,nz,'H',H.min().round(1),H.max().round(1),'veg',nf,known.mean().round(2),'roads',len(RO),'houses',len(HL),'streams',[(q['name'],len(q['p'])) for q in ST],'types',np.bincount(A.ravel()).tolist(),'far',FW,FH,[os.path.getsize(f'ride/{f}{K}.{e}')//1000 for f,e in(('height','png'),('plants','png'),('far','png'),('line','json'),('town','json'))])

"""One landscape of the loop: python3 lp_prep.py KEY. Writes height, track, plants, far hills and town files into ride/."""
import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
from lp_base import *
import pickle,glob
from scipy.spatial import cKDTree
from scipy.ndimage import label,distance_transform_edt,binary_dilation,percentile_filter
from scipy.optimize import isotonic_regression
from skimage.draw import polygon
from PIL import Image,ImageDraw
import lp_parts as Q,er_shore as shore,shore as _sh
shore.inside=_sh.inside
K=sys.argv[1];C=6.;LN=os.environ['LINE']
WHOLE=[];CEM=[]
key,a0,a1,STN=[p for p in Q.P if p[0]==K][0]
L=np.load(LW+'line.npz');pr=np.load(LW+'prof.npz');m=(L['s']>=a0)&(L['s']<=a1);P,s,y=L['S'][m],L['s'][m],pr['y'][m];u=s-s[0];n=len(s);mg=1150
lo,hi=P.min(0)-mg,P.max(0)+mg;ox,oz=np.floor(lo/60)*60;nx,nz=int((hi[0]-ox)//C),int((hi[1]-oz)//C);nx+=nx%2;nz+=nz%2;P=P-[ox,oz]
X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C);H=height(X+ox,Z+oz);SEA=True;big=shore.water(X+ox,Z+oz) if SEA else np.zeros(H.shape,bool);MR=shore.marsh(X+ox,Z+oz);print('water',big.mean().round(3),'marsh',MR.mean().round(3))
H=np.where(~big&(X+ox<-26000)&(H<1.9),1.9+.3*np.sin(X/61)*np.sin(Z/47),H)   # filled ground and shore that today's sheet shows as water or basin
H0=H.copy();H=np.where(big,H,clean(H,C));sm_=gaussian_filter(MR.astype(float),2.5);H=H*(1-sm_)+(np.minimum(H,1.35+.25*np.sin(X/37)*np.sin(Z/41)) if not SEA else 1.35+.25*np.sin(X/37)*np.sin(Z/41))*sm_;H0=np.where(MR,1.3,H0)
if K in('R3','R4'):H=np.maximum(H,1.3+7.5*np.exp(-(((X+ox+35450)/170)**2+((Z+oz-58850)/260)**2)))   # the old island in the San Bruno marsh
if 1:
    wd=np.full(H.shape,1e3)
    for nm,w,W in pickle.load(open(LW+'streams2.pkl' if os.path.exists(LW+'streams2.pkl') else '/tmp/w/loop/streams2.pkl','rb')):
        W=W-[ox,oz];q,_=cKDTree(W).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=200);wd=np.minimum(wd,np.where(np.isfinite(q),q-w*7.6,1e3).reshape(X.shape))
    f=gaussian_filter(np.minimum(grey_closing(gaussian_filter(H,1),size=(31,31)),H+20),3);g_=np.hypot(*np.gradient(gaussian_filter(H,25),C));w_=np.clip((wd-45)/50,0,1)*np.clip((.05-g_)/.02,0,1)*np.clip((f-H-1.2)/.8,0,1);H=H*(1-w_)+f*w_
br=[[b[0]-s[0],b[1]-s[0]] for b in pr['br'] if b[1]>s[0] and b[0]<s[-1]];inB=np.zeros(n,bool)
for a,b in br:inB|=(u>=a-4)&(u<=b+4)
tree=cKDTree(P);dist,idx=tree.query(np.c_[X.ravel(),Z.ravel()]);dist=dist.reshape(X.shape).astype(np.float32);idx=idx.reshape(X.shape);rail=y[idx]
if K=='5' or K=='6': # the great quarry at Logan was a small cut in 1919: carry the hill back over it, after the 1917 contours
    from scipy.interpolate import griddata
    cx,cz=34450-ox,-22450-oz;r=np.hypot((X-cx)/1250,(Z-cz)/760);inn=(r<1)&(dist>70);edge=(r>=1)&(r<1.25)
    if inn.any() and edge.sum()>50:
        e=np.flatnonzero(edge.ravel())[::37];pts=np.r_[np.c_[X.ravel()[e],Z.ravel()[e]],[[33420-ox,-22080-oz],[33900-ox,-22300-oz],[34300-ox,-22400-oz],[33600-ox,-21800-oz]]];v=np.r_[H.ravel()[e],[149,118,112,112]]
        G=griddata(pts,v,(X[inn],Z[inn]),'linear');G=np.where(np.isnan(G),H[inn],G);w=np.clip((1-r[inn])*5,0,1)*np.clip((dist[inn]-70)/60,0,1);H[inn]=H[inn]*(1-w)+np.maximum(H[inn],G)*w;H=np.where(binary_dilation(inn,iterations=4),gaussian_filter(H,3),H)
STREET={K:[(-50,99999)]}.get(K,[])   # a street lies level with the rails from kerb to kerb
if 1:
    _t=np.gradient(P,axis=0);_t/=np.linalg.norm(_t,axis=1)[:,None]
    for a_,b_ in json.load(open(LW+'cut.json')):
        m_=(s[idx]>a_)&(s[idx]<b_)&(dist<44);lt=(X-P[idx][...,0])*_t[idx][...,1]-(Z-P[idx][...,1])*_t[idx][...,0]
        if not m_.any():continue
        e_=[map_coordinates(H,[(P[idx][m_][:,1]-_t[idx][m_][:,0]*d_)/C,(P[idx][m_][:,0]+_t[idx][m_][:,1]*d_)/C],order=1,mode='nearest') for d_ in(-46,46)];w_=np.clip((lt[m_]+46)/92,0,1);H[m_]=e_[0]*(1-w_)+e_[1]*w_
sw=np.zeros(n);tu=[[float(a-s[0]),float(b-s[0])] for a,b in pr['tun'] if a>s[0]+40 and b<s[-1]-40];inT=np.zeros(n,bool)
for a,b in tu:inT|=(u>=a)&(u<=b)
for a_,b_ in STREET:sw=np.maximum(sw,np.clip(np.minimum(u-a_+12,b_+12-u)/12,0,1))
sw=np.where(inB,0,sw)[idx];w0=6.5+5.5*sw;t=np.clip((dist-w0)/14,0,1);t=t*t*(3-2*t);ok=~inB[idx]&~inT[idx]&(dist<39+8.5*sw);H=np.where(ok,(rail-.75+.6*sw)*(1-t)+H*t,H);H=np.where(inB[idx]&(dist<14),np.minimum(H,rail-3.0),H)
from er_tracks import SPM as _SM
from shapely.geometry import LineString as _L0
_q=np.array(_L0(_SM).segmentize(4).coords)+[7,0];SPQ=_q;_d0,_i0=cKDTree(_q-[ox,oz]).query(np.c_[X.ravel(),Z.ravel()]);_sd=np.r_[0,np.cumsum(np.hypot(*np.diff(_q,axis=0).T))];_x0=_sd[np.hypot(_q[:,0]+26284,_q[:,1]-79793).argmin()]
def SPY(s_):   # rail height of the main line around the bridge over the Key tracks
    e_=np.abs(s_-_x0);return 4.1+4.2*(lambda t:t*t*(3-2*t))(np.clip((680-e_)/640,0,1))
_d0=_d0.reshape(X.shape);_y0=SPY(_sd[_i0]).reshape(X.shape);_near=np.abs(_sd[_i0]-_x0).reshape(X.shape)<690;_w=np.clip((_d0-26)/14,0,1);_w=_w*_w*(3-2*_w);H=np.where(_near&(_d0<40)&(dist>11),np.maximum(H,(_y0-.75)*(1-_w)+H*_w),H);H=np.where(_near&(_d0<40)&(dist<=11),rail-.75,H)
H=np.where(big&~np.isin(idx,np.flatnonzero(inB))&(dist<8.5),rail-.75,H)
if K=='KY1':H=np.where(big&(s[idx]<1172)&(dist<40),-1.8,H)   # open water under the trestle
protect=np.where(inB[idx],1,np.clip((dist-6.5)/5,0,1))
hole=np.zeros(H.shape,np.uint8);tang=np.gradient(P,axis=0);tang/=np.linalg.norm(tang,axis=1)[:,None]   # both tracks run through one bore, its middle 1.98 m right of the first track
for a,b in tu:
    for por,sg in((a,1),(b,-1)):
        k0=min(int(round(por/5)),n-1);d=tang[k0]*sg;o=P[k0]+np.array([tang[k0][1],-tang[k0][0]])*-2.2;along=(X-o[0])*d[0]+(Z-o[1])*d[1];lat=(X-o[0])*d[1]-(Z-o[1])*d[0];deep=min(60,(b-a)/2)
        z_=(abs(lat)<17)&(along>4)&(along<deep);H=np.where(z_,np.maximum(H,y[k0]+10.5),H);fr=(abs(lat)<11.5)&(along<=4)&(along>-20);H=np.where(fr,y[k0]-.75,H)
        ac=along+C/2*(d[0]+d[1]);lc=lat+C/2*(d[1]-d[0]);hole|=((abs(lc)<8.6)&(ac>-3)&(ac<12)).astype(np.uint8)*255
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
        if 'slough' in nm.lower():wy=np.full(len(c),.3)
        cd,ci=cKDTree(c).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=w*7.6+60);cd=cd.reshape(X.shape);good=np.isfinite(cd);ci=np.where(good.ravel(),ci,0).reshape(X.shape);e=np.where(good,cd-w*7.6,99.)  # metres outside the water's edge
        wl=wy[ci];bed=wl-np.clip(-e/6,.12,1.6)-.25;bank=wl+.35+np.clip(e,0,99)*.42
        H2=np.where(e<0,np.minimum(H,bed) if 0 else bed,np.where(H>bank,bank+(H-bank)*np.clip((e-3)/16,0,1)**1.5,np.maximum(H,np.where(e<14,wl+.35-(e-6).clip(0)*.05,-99))));z=good&(e<22);H=np.where(z,H*(1-protect)+H2*protect,H);wetd=np.minimum(wetd,e)
        ST.append(dict(name=nm,w=w,p=[[round(float(p),1),round(float(q),2),round(float(r_),1),w] for (p,r_),q in zip(c,wy)]))
sd=gaussian_filter(big.astype(float),3);H=np.where(big&(wetd>4)&(dist>8.5),np.where(dist<20,np.minimum(H,-.4-(dist-8.5)*.12),-1.2-4*sd),H)
H=np.where(big&inB[idx]&(dist<=20),np.where(wetd>4,-1.6,np.minimum(H,-.5)),H)   # open water under a bridge
LK=[]
for nm,cx,cz,rx,rz in():
    x,z=cx*1000-ox,cz*1000-oz
    if not(300<x<(nx-60)*C and 300<z<(nz-60)*C):continue
    r=np.hypot((X-x)/rx,(Z-z)/rz)*(1+.12*np.sin(np.arctan2(Z-z,X-x)*3+1));lv=np.percentile(H[r<1.2],12);H=np.where(r<1,np.minimum(H,lv-.9*np.clip((1-r)*5,0,1)),H);k=(r>=1)&(r<1.5);H=np.where(k,np.maximum(H,lv+(r-1)*1.2),H);wetd=np.where(r<1,-5,np.minimum(wetd,np.where(r<1.5,(r-1)*rx,99)));LK.append([round(x),round(z),round(float(lv-.12),2),rx,rz])
H=np.where(MR&(wetd>12)&(dist>42),np.maximum(H,.75),H);far=dist>700;v=np.where(far,np.round(gaussian_filter(H,1.)*4)/4,np.round(H*20)/20);v=np.where(dist<60,H,v);v=np.where(big,np.round(H*2)/2,v);q16=np.clip((v+20)*50,0,65535).astype(np.uint16)
Image.fromarray(np.dstack([(q16>>8).astype(np.uint8),(q16&255).astype(np.uint8),hole])).save(f'/work/ride/height{K}.png',compress_level=9)
# ---- plants. The survey's own woodland tint for the Morgan Hill sheet, California's vegetation map elsewhere, farmland on the valley floor
SV=2;pc,pnx,pnz=12,nx//2,nz//2;im=Image.new('L',(pnx,pnz),255);ht=Image.new('L',im.size,0);cv=Image.new('L',im.size,0);dr=[ImageDraw.Draw(i) for i in(im,ht,cv)]
src=open('/work/net/prep_veg2.py').read();exec(src[src.index('def cls'):src.index('im=Image.new')])
bx=(ox+OX,oz+OZ,ox+OX+nx*C,oz+OZ+nz*C);nf=0
for f in glob.glob('/tmp/w/loop/veg/g*.json'):
    q_=[int(v)*3000 for v in f.split('/')[-1].split('_')[1:3]]
    if q_[0]>bx[2] or q_[0]+3000<bx[0] or q_[1]>bx[3] or q_[1]+3000<bx[1]:continue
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
    e,i=distance_transform_edt(~known,return_indices=True);fill=~known&(e<9);A=np.where(fill,A[i[0],i[1]],A);HT=np.where(fill,HT[i[0],i[1]],HT);CV=np.where(fill,CV[i[0],i[1]],CV);known|=fill
rs=np.random.default_rng(5);nz_=gaussian_filter(rs.random(A.shape),14);nz_=(nz_-nz_.mean())/nz_.std()
north=gz/np.maximum(sl,.02)   # ground that falls to the north holds shade and trees
gs=np.where((north<-.25)&(sl>.16)&(nz_>-.6),5,np.where((sl>.3)&(nz_>.7),1,0));A=np.where(known,A,gs);HT=np.where(known,HT,np.where(gs==5,32,2));CV=np.where(known,CV,np.where(gs==5,62,20))
flat=gaussian_filter((sl<.055).astype(float),3)>.6;A=np.where(flat&~bV,12,A)
dn=np.zeros((A.shape[0],A.shape[1]))   # built-up ground: where the streets lie close together, and all of the city north of the county line
for k_,w_,p_ in pickle.load(open(LW+'roads.pkl','rb'))[0]:
    if k_!='street':continue
    q_=((np.asarray(p_)-[ox,oz])/12).astype(int);q_=q_[(q_>=0).all(1)&(q_[:,0]<A.shape[1])&(q_[:,1]<A.shape[0])];dn[q_[:,1],q_[:,0]]=1
gz=np.arange(A.shape[0])[:,None]*12+oz;A=np.where((A==12)&((gaussian_filter(dn,9)>.045)),16,A)
A=np.where((A==12)&((ZV>70300)|(XV<-16500)&(ZV>69700)),16,A)
coast=SEA&(distance_transform_edt(~bV)*12<60)&~bV&~MR[::2,::2][:pnz,:pnx];A=np.where(coast&(A!=5),17,A)
marsh=MR[::2,::2][:pnz,:pnx]
A=np.where(marsh&~bV,13,A);A=np.where((wV<26+nz_*8)&(wV>-2)&~bV&(A!=17),14,A);A=np.where(bV,0,A);CV=np.where(bV,0,CV);CV=np.where(A>=12,60,CV)
wood=np.isin(A,range(1,12));w_=wood&~((north<-.25)&(sl>.2)&(rel<1.5));scrub=w_&(nz_>1.2);A=np.where(w_,np.where(scrub,1,0),A);CV=np.where(w_,np.where(scrub,45,5),CV);HT=np.where(w_,4,HT)   # grazed grass north of San Bruno, as photographs of the time show
if K=='KY8':pass
if K in('R1','R2'):A=np.where(~bV&(gaussian_filter(dn,9)>.03)&(A!=18),16,A);HT=np.where(A==16,0,HT)
for P_ in WHOLE+CEM:
    k_=shore.inside(np.array(P_,float),XV,ZV);A=np.where(k_&~bV,18,A);HT=np.where(k_,30,HT);CV=np.where(k_,14,CV)
for q_ in('P4','P3') if K in('R4','R5') else ():   # what was settled for the steam line holds here too
    l_=json.load(open(f'/work/ride/line{q_}.json'));a_=np.asarray(Image.open(f'/work/ride/plants{q_}.png'));i_=int(round((ox-l_['dx'])/12));j_=int(round((oz-l_['dz'])/12));gi,gj=np.meshgrid(np.arange(A.shape[1])+i_,np.arange(A.shape[0])+j_);ok=(gi>=0)&(gj>=0)&(gi<a_.shape[1])&(gj<a_.shape[0])&(ZV<57500);v_=a_[gj.clip(0,a_.shape[0]-1),gi.clip(0,a_.shape[1]-1)];A=np.where(ok,np.round(v_[...,0]/10).astype(int),A);HT=np.where(ok,v_[...,1],HT);CV=np.where(ok,v_[...,2],CV);print(q_,ok.mean().round(2))
Image.fromarray(np.dstack([A*10,HT,CV]).astype(np.uint8)).save(f'/work/ride/plants{K}.png',compress_level=9)
FW,FH=int((nx*C+18000)//60)+2,int((nz*C+18000)//60)+2;FX,FZ=np.meshgrid(-9000+np.arange(FW)*60.,-9000+np.arange(FH)*60.);a_,tf=dem();sm=gaussian_filter(a_,3);lo_,la_=T.transform(FX+ox+OX,FZ+oz+OZ,direction='INVERSE');c_,r_=tf*(lo_,la_);hf=map_coordinates(sm,[r_-.5,c_-.5],order=1,mode='nearest');hf=np.where(shore.water(FX+ox,FZ+oz)|(hf<.5),-4,np.where(shore.marsh(FX+ox,FZ+oz),1.3,hf));q=np.clip((hf+10)*50,0,65535).astype(np.uint16);Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save(f'/work/ride/far{K}.png',compress_level=9)
stn=[[q[0],int(round(q[1]-s[0]))] for q in STN]
json.dump(dict(cell=C,nx=nx,nz=nz,base=-20,scale=50,step=5.,s0=float(s[0]),dx=float(ox),dz=float(oz),**({'sea':.1} if SEA else {}),x=[round(float(v),2) for v in P[:,0]],z=[round(float(v),2) for v in P[:,1]],y=[round(float(v),3) for v in y],bridges=[[round(float(v),1) for v in b] for b in br],tunnels=[[round(a,1),round(b,1)] for a,b in tu],stations=stn,creek=[],streams=ST,lakes=LK),open(f'/work/ride/line{K}.json','w'),separators=(',',':'))
# ---- roads and houses
R,HO=pickle.load(open(LW+'roads.pkl','rb'));RO=[]
sea_d=distance_transform_edt(~big) if SEA else None
for k,w,p in R:
    p=p-[ox,oz];ins=(p[:,0]>40)&(p[:,1]>40)&(p[:,0]<(nx-8)*C)&(p[:,1]<(nz-8)*C);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
    for a,b in zip(r[::2],r[1::2]):
        q=p[a:b]
        if len(q)<4:continue
        d,_=tree.query(q);lim=1250 if k!='street' else (1700 if K in('K2','K3') else 1250 if K=='R1' else 1100 if K=='R2' else 950)
        if d.min()>lim:continue
        q=np.c_[gaussian_filter1d(q[:,0],1,mode='nearest'),gaussian_filter1d(q[:,1],1,mode='nearest')];
        if SEA:
            f=big[np.clip((q[:,1]/C).round().astype(int),0,nz-1),np.clip((q[:,0]/C).round().astype(int),0,nx-1)];f|=shore.water(q[:,0]+ox,q[:,1]+oz)
            if f.mean()>.12:
                if (~f).sum()<14:continue
                r2=np.flatnonzero(np.diff(np.r_[0,(~f).astype(int),0]));j=np.argmax(r2[1::2]-r2[::2]);q=q[r2[2*j]:r2[2*j+1]]
                if len(q)<14 or sea_d[int(np.clip(q[len(q)//2,1]/C,0,nz-1)),int(np.clip(q[len(q)//2,0]/C,0,nx-1))]<14:continue
        pass
        RO.append(dict(k=k,w=w,p=[[round(float(e),1),round(float(f),1)] for e,f in q]))
if K=='3': # Santa Cruz itself was already read for the mountain line
    t2=json.load(open('/work/ride/town.json'))[1]
    for r in t2['roads']:
        q=np.array(r['p'],float)+[-6676-ox,-16897-oz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,1]<(nz-8)*C)&(q[:,0]+ox<330);r2=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r2[::2],r2[1::2]):
            if b-a>3 and tree.query(q[a:b])[0].min()<1100:RO.append({**r,'p':q[a:b].round(1).tolist()})
    HO=HO[HO[:,0]>120];HO=np.vstack([HO[:,:2],[[x-6676,z-16897] for x,z,*_ in t2['houses'] if x-6676<=120]])
EX={}
if K in('10','C2','S3'): # Los Gatos as drawn for the mountain line
    t2=json.load(open('/work/ride/town.json'))[0];RO=[r for r in RO if np.median([p[1] for p in r['p']])+oz>13300]
    for r in t2['roads']:
        q=np.array(r['p'],float)-[ox,oz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,1]+oz<13420);r2=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r2[::2],r2[1::2]):
            if b-a>3 and tree.query(q[a:b])[0].min()<1100:RO.append({**r,'p':q[a:b].round(1).tolist()})
    HO=HO[HO[:,1]>13330];HO=np.vstack([HO[:,:2],[[x,z] for x,z,*_ in t2['houses'] if z<=13330]])
    fl=np.array(t2['flume']);fl=fl[fl[:,1]>oz+60];EX=dict(flume=[[round(a-ox,1),round(b-oz,1),round(c,2)] for a,b,c in fl],pool=[t2['pool'][0]-ox,t2['pool'][1]-oz,t2['pool'][2]])
h=HO[:,:2]-[ox,oz];d,_=tree.query(h);far_=700;h=h[d<far_];HL=[[round(float(a)),round(float(b)),12] for a,b in h]
json.dump(dict(roads=RO,houses=HL,**EX),open(f'/work/ride/town{K}.json','w'),separators=(',',':'))
sh=np.clip(.6+.5*((np.gradient(H,C)[1]-np.gradient(H,C)[0])*.6),0,1)*220;o=np.dstack([sh]*3);pal={12:(200,190,110),13:(90,150,120),14:(60,140,60),5:(70,100,50),1:(130,130,80),2:(20,70,40),3:(40,100,70),17:(180,180,140)};AA=np.kron(A,np.ones((2,2),int))[:nz,:nx]
AA=np.pad(AA,((0,nz-AA.shape[0]),(0,nx-AA.shape[1])),'edge')
for k,c in pal.items():o[AA==k]=o[AA==k]*.55+np.array(c)*.45
o[wetd<0]=[40,110,220];o[big]=[60,110,180];o[dist<7]=[214,18,126];o[inB[idx]&(dist<14)]=[255,0,0];I=Image.fromarray(o[::-1].astype(np.uint8));g=ImageDraw.Draw(I)
for r in RO:g.line([(p/C,nz-q/C) for p,q in r['p']],fill=(60,40,20) if r['k']!='street' else (120,60,20),width=1)
for a,b,_ in HL:g.point((a/C,nz-b/C),fill=(255,255,255))
for q in stn:p=P[min(n-1,int(q[1]/5))];g.ellipse([p[0]/C-5,nz-p[1]/C-5,p[0]/C+5,nz-p[1]/C+5],outline=(255,255,0));g.text((p[0]/C+7,nz-p[1]/C),q[0],fill=(255,255,0))
I.save(f'{LW}land{K}.png')
print(K,'grid',nx,nz,'H',H.min().round(1),H.max().round(1),'veg',nf,known.mean().round(2),'roads',len(RO),'houses',len(HL),'streams',[(q['name'],len(q['p'])) for q in ST],'types',np.bincount(A.ravel()).tolist(),'far',FW,FH,[os.path.getsize(f'/work/ride/{f}{K}.{e}')//1000 for f,e in(('height','png'),('plants','png'),('far','png'),('line','json'),('town','json'))])

off=np.c_[np.gradient(P[:,1]),-np.gradient(P[:,0])];off/=np.linalg.norm(off,axis=1)[:,None];q=P-off*3.1;d=json.load(open(f'/work/ride/line{K}.json'))
sec=dict(x=q[:,0].round(2).tolist(),y=y.round(2).tolist(),z=q[:,1].round(2).tolist(),step=5,depots=[],plain=1,second=1,el=1);tw=max(0,int((float(L['two'])-s[0])//5));sec.update({k:sec[k][tw:] for k in'xyz'});d['steam']=[sec] if n-tw>60 else []
def cut(P_,Y,dep=(),**k):
    q=P_-[ox,oz];ins=(q>30).all(1)&(q[:,0]<nx*C-30)&(q[:,1]<nz*C-30);e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
    for a,b in zip(e[::2],e[1::2]):
        if b-a<30:continue
        z=Y[a:b] if Y is not None else gaussian_filter1d(map_coordinates(H,[q[a:b,1]/6,q[a:b,0]/6],order=1),9,mode='nearest')+.42
        d['steam'].append(dict(x=q[a:b,0].round(2).tolist(),y=np.round(z,2).tolist(),z=q[a:b,1].round(2).tolist(),step=5,depots=[dict(name=n,s=int(m-a*5),side=sd) for n,m,sd in dep if a*5+20<m<b*5-20],**k));print('steam',k,(b-a)*5,d['steam'][-1]['depots'])
PP=P+[ox,oz] if abs(P).max()<30000 and P.min()>=0 else P
from er_tracks import T_
for nm_,kw,W_,Y0 in T_:
    from shapely.geometry import LineString as _LS
    for o_ in Y0:
        ov=np.array(_LS(W_).segmentize(2).coords);ov=np.c_[gaussian_filter1d(ov[:,0],16,mode='nearest'),gaussian_filter1d(ov[:,1],16,mode='nearest')];t_=np.gradient(ov,axis=0);t_/=np.linalg.norm(t_,axis=1)[:,None];ov=ov+np.c_[t_[:,1],-t_[:,0]]*o_
        c_=np.r_[0,np.cumsum(np.hypot(*np.diff(ov,axis=0).T))];u_=np.arange(0,c_[-1],5.);ov=np.c_[np.interp(u_,c_,ov[:,0]),np.interp(u_,c_,ov[:,1])];dd,jj=cKDTree(PP).query(ov);k_=(dd<1700)
        e_=np.flatnonzero(np.diff(np.r_[0,k_.astype(int),0]))
        for a_,b_ in zip(e_[::2],e_[1::2]):
            v_=ov[a_:b_];q_=v_-[ox,oz]
            if len(v_)<30:continue
            yo=gaussian_filter1d(map_coordinates(H,[q_[:,1]/6,q_[:,0]/6],order=1,mode='nearest'),14,mode='nearest')+.42;yo=np.maximum(yo,3.);w_=gaussian_filter1d(np.clip((55-dd[a_:b_])/25,0,1),6);yo=yo*(1-w_)+y[jj[a_:b_]]*w_
            if nm_.startswith('main line') or nm_=='sh line':_e,_k=cKDTree(SPQ).query(v_);_g=np.where(_e<42,1,0)*np.clip((690-abs(_sd[_k]-_x0))/60,0,1);yo=yo*(1-_g)+SPY(_sd[_k])*_g
            cut(v_,yo,plain=1,**kw)
json.dump(d,open(f'/work/ride/line{K}.json','w'),separators=(',',':'))
json.dump(dict(key=K,base=Q.BASE[LN]+float(s[0]),len=(n-1)*5,dx=float(ox),dz=float(oz),nx=nx,nz=nz,tunnels=[],stations=[[q[0],q[1],1,0] for q in stn],pts=(P[::6]+[ox,oz]).round(1).tolist(),gap=30,size=[os.path.getsize(f'/work/ride/{f}{K}.png') for f in('height','plants','far')]),open(f'/tmp/w/net/part{K}.json','w'))

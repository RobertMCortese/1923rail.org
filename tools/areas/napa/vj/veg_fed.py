"""Tree kind and density from federal maps: Forest Service tree canopy cover (30 m) and LANDFIRE 2025 vegetation type and height.
veg_fed.py wide RIDE      writes the distant hills' plants into the blue channel of wide.png
veg_fed.py plants RIDE    fills plants*.png where neither state map reached and flat guesses stood. Run after each new line is prepared; running it twice changes nothing.
The federal cover reads low against the state's laser survey, so it is scaled for each plant type by the ratio found where both exist (six landscapes)."""
import sys,glob,json,re,numpy as np
from PIL import Image
D=np.load('/work/project/trees/federal.npz');TCC,EVT,EVH=D['tcc'],D['evt'],D['evh'];X0,Z0=-66000,-76000   # metres from the ride's origin, 30 m squares, row 0 in the south
K={0:[7129,7130,7131,9301],1:[7105,7096,7097,7128,7092,9337],2:[7015],3:[7027,7030,7177],4:[7043,7014],5:[7029,7113],9:[7112,7114,7265,7264,7261,7260]}
LUT=np.full(12000,255,np.uint8)
for t,v in K.items():LUT[v]=t
T=LUT[np.clip(EVT,0,11999)]
SC=np.array([.3,1,1.32,1.37,1.5,1.85,1,1,2,2.1,1.3,1.5]);HF=np.array([4,4,90,85,45,38,40,40,45,40,45,25])   # cover ratio, height in feet where the height map has none
C=np.where(TCC<=100,TCC,0).astype(np.float32);t_=np.where(T<12,T,0);C=np.clip(C*SC[t_],0,97)
gx=np.arange(T.shape[1])*30+X0;gz=np.arange(T.shape[0])*30+Z0;T=np.where((T==4)&(gx[None]-.0<9000)&(gz[:,None]<16000),3,T)   # mixed evergreen forest is Douglas-fir and tanoak in the Santa Cruz Mountains, bay and oak east of the valley
if sys.argv[1]=='wide':
    f=sys.argv[2]+'/wide.png';a=np.array(Image.open(f).convert('RGB'));H,W=a.shape[:2];o=np.zeros((H,W),np.uint8)
    for j in range(H):
        r=(-72000+j*240-120-Z0)//30
        for i in range(W):
            c=(-50000+i*240-120-X0)//30;t=T[r:r+8,c:c+8].ravel();k=t<12
            if k.sum()<26:continue
            n=np.bincount(t[k],minlength=12);b=n.argmax();o[j,i]=(b+1)*16+round(float(C[r:r+8,c:c+8].ravel()[k].mean())/100*15)
    a[...,2]=o;Image.fromarray(a).save(f,compress_level=9);print('known',(o>0).mean().round(2),np.bincount(o.ravel()>>4))
else:
    M=json.load(open(sys.argv[2]+'/loop.json'))['parts'];P={}
    for i,p in enumerate(M):P.setdefault(p.get('key') or ['','2'][i],p)
    G=[(0,2,20),(0,0,20),(5,32,62),(1,2,20),(1,0,20),(5,0,20),(5,2,20),(0,3,8),(1,3,21),(5,32,60)]   # the last three are what an earlier run left where the federal maps knew nothing
    for k,p in P.items():
        if k in('','2'):continue
        f=f'{sys.argv[2]}/plants{k}.png';a=np.array(Image.open(f).convert('RGB'));A=np.round(a[...,0]/10).astype(int);g=np.zeros(A.shape,bool)
        for t,h,c in G:g|=(A==t)&(a[...,1]==h)&(a[...,2]==c)
        if not g.any():continue
        j,i=np.nonzero(g);r=((j*12+p['dz']-Z0)//30).astype(int);c=((i*12+p['dx']-X0)//30).astype(int);ok=(r>=0)&(r<T.shape[0])&(c>=0)&(c<T.shape[1]);r,c=r.clip(0,T.shape[0]-1),c.clip(0,T.shape[1]-1);t=np.where(ok,T[r,c],255);kn=t<12
        h=EVH[r,c].astype(int);hf=np.where((h>100)&(h<200),(h-100)*3.28,HF[np.where(kn,t,0)]).clip(1,250)
        old=A[j,i];a[j,i,0]=np.where(kn,t,old)*10;a[j,i,1]=np.where(kn,hf,np.where(old==5,32,3)).astype(np.uint8);cv=np.where(kn,C[r,c].round(),np.where(old==0,8,np.where(old==1,21,60)));a[j,i,2]=cv.astype(np.uint8)
        Image.fromarray(a).save(f,compress_level=9);print(k,f'{g.mean():.0%} guessed, {kn.mean():.0%} of it now mapped')

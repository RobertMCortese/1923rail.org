import sys,os;os.environ['DEM']='/tmp/w/net/bc/dem.tif'
from lp_base import *
from PIL import Image,ImageDraw
L=np.load('/tmp/w/net/dvr/line.npz');S,s=L['S'],L['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
# straightened strip: along = columns (5 m), across -60..60 m
a,b=map(int,sys.argv[1].split(','));rows=[]
o=np.arange(-60,60.1,1.)
def strip(a,b):
    u=np.arange(a,b,2.);X=np.interp(u,s,S[:,0]);Z=np.interp(u,s,S[:,1]);tx=np.interp(u,s,t[:,0]);tz=np.interp(u,s,t[:,1])
    H=np.stack([height(X+tz*q,Z-tx*q) for q in o]);g0,g1=np.gradient(H,1.,2.);sh=np.clip(.6-g0*.9-g1*.4,0,1)*255;A=np.stack([sh]*3,-1).astype(np.uint8);A[60]=(255,0,255)
    return A
n=(b-a)//2800+1;im=Image.new('RGB',(1400,n*130))
for k in range(n):
    A=strip(a+k*2800,min(a+(k+1)*2800,s[-1]));im.paste(Image.fromarray(A),(0,k*130));ImageDraw.Draw(im).text((3,k*130+3),str(a+k*2800),fill=(255,255,0))
im.save('/tmp/w/net/dvr/hs.png')

import sys,numpy as np
from lp_base import height
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
def hv(cx,cz,r,S,out,ls=('fre','nil')):
    X,Z=np.meshgrid(np.arange(cx-r,cx+r,S),np.arange(cz+r,cz-r,-S));H=height(X,Z);R=H-gaussian_filter(H,40/S);im=Image.fromarray(np.clip(128+R*60,0,255).astype(np.uint8)).convert('RGB');g=ImageDraw.Draw(im)
    for l,c in zip(ls,('red','lime')):
        try:q=np.load(f'/tmp/w/net/{l}/line.npz')['S']
        except Exception:continue
        g.line([((p[0]-cx+r)/S,(cz+r-p[1])/S) for p in q],fill=c)
        for i in range(0,len(q),40):g.text(((q[i,0]-cx+r)/S,(cz+r-q[i,1])/S),str(i*5),fill=c)
    im.save(out)
if __name__=='__main__':a=sys.argv;hv(*map(float,a[1:5]),a[5])

"""Trees in Sacramento's parks and squares: python3 cct_parks.py FILES (folder with plantsCK.png, plantsCI.png). Run after cct_bed.py."""
import sys,json,numpy as np
from PIL import Image
from matplotlib.path import Path
O=np.array([41997,163272.]);E=np.array([.9521,-.3058]);U=np.array([.3058,.9521]);q=lambda a,b,c,d:[tuple(O+E*x+U*y) for x,y in((a,b),(c,b),(c,d),(a,d))]
B=lambda n,v:q((n-8)*124+9,v,(n-7)*124-9,v+108)   # one block east of street n
G=[(q(262,528,862,766),(50,60,62)),(B(9,1044),(50,45,50)),(B(9,142),(50,45,48)),(B(15,142),(50,45,48)),(B(27,142),(50,45,48)),(B(27,1044),(50,45,48)),(q(-238,-610,-10,-262),(50,40,38)),([(41900,162380),(42090,162320),(41960,161850),(41740,161870)],(50,45,45))]
if __name__=='__main__':
    for K in('CK','CI'):
        f=f'{sys.argv[1]}/plants{K}.png';m=json.load(open(f'{sys.argv[1]}/line{K}.json'));a=np.array(Image.open(f).convert('RGB'));z,x=np.mgrid[0:a.shape[0],0:a.shape[1]];P=np.c_[x.ravel()*12+m['dx'],z.ravel()*12+m['dz']];n=0
        for v,d in G:k=Path(v).contains_points(P).reshape(a.shape[:2]);a[k]=d;n+=k.sum()
        Image.fromarray(a).save(f,compress_level=9);print(K,n,'squares of 12 m')

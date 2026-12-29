"""This line's copy: squares wholly over the bore (roof 5.7 m) are closed too, or a pit shows behind the portal.
Closes squares of ground that were left out beside a tunnel mouth without need: python3 flat_squares.py HEIGHT.png LINE.json OUT.png
Only a square that slopes up across the opening itself has to be left out. The flat ones in front, and those wholly beside the bore, showed as holes with the sky in them."""
import sys,json,numpy as np
from PIL import Image
A,J,O=sys.argv[1:4];d=json.load(open(J));im=np.array(Image.open(A).convert('RGB'));H=(im[...,0].astype(int)*256+im[...,1])/d['scale']+d['base'];C=d['cell'];P=np.c_[d['x'],d['z']];y=np.array(d['y']);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
mouths=[round(min(max(e/d['step'],0),len(P)-1)) for t in d['tunnels'] for e in t];n=0;k=0
for j,i in np.argwhere(im[...,2]>128):
    q=np.array([[i,j],[i+1,j],[i,j+1],[i+1,j+1]])*C;m=min(mouths,key=lambda m:np.hypot(*(P[m]-q.mean(0))));v=q-P[m];lat=v[:,0]*T[m][1]-v[:,1]*T[m][0];h=H[[j,j,j+1,j+1],[i,i+1,i,i+1]]-y[m]
    if h.min()>6.3 or h.max()<.0 or lat.min()>3.1 or lat.max()<-3.1:im[j,i,2]=0;n+=1
    else:k+=1
Image.fromarray(im).save(O,compress_level=9);print(A.split('/')[-1],'closed',n,'left out',k)

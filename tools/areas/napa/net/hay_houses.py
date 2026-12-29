"""Masonic Home: its own block and the drive's lettering on the 1915 sheet were read as houses."""
import json
f='/work/ride/townI1.json';t=json.load(open(f));l=json.load(open('/work/ride/lineI1.json'));n=len(t['houses'])
t['houses']=[q for q in t['houses'] if not(-1060<q[0]+l['dx']<-885 and 54480<q[1]+l['dz']<54680)];json.dump(t,open(f,'w'),separators=(',',':'));print(n,len(t['houses']))
# the building stood on a levelled shelf of the spur
import numpy as np
from PIL import Image
g='/work/ride/heightI1.png';im=np.array(Image.open(g));print(im.shape,im.dtype)
H=(im[...,0].astype(float)*256+im[...,1])/50-20;J,I=np.mgrid[:H.shape[0],:H.shape[1]];x=I*6+l['dx']+972;z=J*6+l['dz']-54621;d=np.hypot(x,z);w=np.clip((105-d)/55,0,1);w=w*w*(3-2*w);y=np.median(H[d<30]);print('pad',y,H[d<50].min(),H[d<50].max())
N=H*(1-w)+y*w;v=np.round((N+20)*50).astype(int);m=w>0;im[...,0][m]=(v>>8)[m];im[...,1][m]=(v&255)[m];Image.fromarray(im).save(g)
# as on the other lines, houses stand up to 850 m from the rails; the middle of Hayward belongs to the streetcar's own landscape
from scipy.spatial import cKDTree
t=json.load(open(f));D=cKDTree(np.c_[l['x'],l['z']]).query(np.array([h[:2] for h in t['houses']]))[0];t['houses']=[h for h,d_ in zip(t['houses'],D) if d_<850];json.dump(t,open(f,'w'),separators=(',',':'));print(len(t['houses']))

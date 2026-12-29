# Oakland Mole's ferry slips and shore as the Seventh Street landscape (RB1) already has them, so boats lie in water in P6 too. Run last, after vj_steam.py.
import json,numpy as np
from PIL import Image
R='/work/vj/ride/';V='/work/vride/'
def H(p,k):
    d=json.load(open(p+f'line{k}.json'));im=np.array(Image.open(p+f'height{k}.png').convert('RGB'));return d,im,(im[...,0].astype(float)*256+im[...,1])/d['scale']+d['base']
a,A,ha=H(R,'P6');b,B,hb=H(V,'RB1');c=a['cell'];Z,X=np.mgrid[:ha.shape[0],:ha.shape[1]]
j=np.round((Z*a['cell']+a['dz']-b['dz'])/b['cell']).astype(int);i=np.round((X*a['cell']+a['dx']-b['dx'])/b['cell']).astype(int);ok=(j>=0)&(i>=0)&(j<hb.shape[0])&(i<hb.shape[1])
g=np.where(ok,hb[j.clip(0,hb.shape[0]-1),i.clip(0,hb.shape[1]-1)],99);m=(g<-1)&(ha>-1)
wx,wz=X*c+a['dx'],Z*c+a['dz'];m&=(wx<-27300)
v=np.round((np.maximum(g,a['base'])-a['base'])*a['scale']).astype(int);A[...,0]=np.where(m,v>>8,A[...,0]);A[...,1]=np.where(m,v&255,A[...,1])
Image.fromarray(A).save(R+'heightP6.png',compress_level=9);print('squares taken from RB1',m.sum(),'of',ok.sum(),'elsewhere',((g<-1)&(ha>0)&~m).sum())

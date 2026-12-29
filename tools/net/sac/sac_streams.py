"""The Sacramento River (federal hydrography) and the American River as the sheet of 1911 draws it, mouth first -> streams2.pkl"""
import pickle,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
r=[q for q in pickle.load(open('/tmp/w/net/cct/streams2.pkl','rb')) if q[0]=='Sacramento River']
P=np.array([(40300+5*x,166300-5*y) for x,y in((640,-60),(690,0),(720,50),(770,105),(810,150),(860,178),(930,215),(980,225),(1040,190),(1090,165),(1150,158),(1200,180),(1260,230),(1330,290),(1400,330),(1460,365),(1560,420),(1650,440))],float)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,d[-1],8.);r.append(('American River',6.,np.c_[gf(np.interp(u,d,P[:,0]),12),gf(np.interp(u,d,P[:,1]),12)]))
pickle.dump(r,open('/tmp/w/net/sac/streams2.pkl','wb'));print([(q[0],q[1],len(q[2])) for q in r])

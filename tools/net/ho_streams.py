"""Streams between Gilroy and Tres Pinos, read off the 1917 and 1923 sheets."""
import pickle,sys;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
N=[('Carnadero Creek',1.5,[(38.7,-13.1),(39.3,-13.4),(39.85,-13.85),(40.5,-14.1),(41.0,-14.58),(41.9,-15.0),(42.3,-16.4),(42.7,-17.9)]),
('Llagas Creek',1.1,[(41.2,-11.4),(42.0,-12.5),(43.0,-13.3),(43.7,-13.75),(44.05,-14.6),(44.1,-15.05)]),
('Pajaro River',2.4,[(44.6,-14.2),(44.1,-15.05),(43.85,-15.8),(43.8,-16.6),(43.6,-17.05),(43.2,-17.6),(42.5,-18.3),(41.7,-18.9)]),
('Millers Canal',.9,[(46.5,-14.2),(45.0,-15.3),(44.2,-16.0),(43.85,-16.35)]),
('Santa Ana Ditch',.35,[(54.86,-28.85),(54.87,-28.2),(54.78,-27.4),(54.72,-26.8),(54.72,-26.0),(54.68,-25.2)]),
('Airline Creek',.35,[(59.55,-32.2),(59.1,-32.3),(58.75,-32.12),(58.45,-31.85),(58.0,-31.6),(57.3,-31.42),(56.85,-31.24),(56.6,-31.1),(56.15,-30.92),(55.8,-30.75),(55.24,-30.58),(55.33,-30.2),(55.34,-29.85),(54.95,-29.55)]),
('Tres Pinos Creek',3.2,[(60.75,-35.3),(60.6,-34.9),(60.5,-34.4),(60.0,-34.15),(59.2,-33.98),(58.5,-34.1),(57.7,-34.4),(57.3,-34.8)])]
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(L.one,N))
    
    import numpy as np;from scipy.ndimage import gaussian_filter1d as gf   # the old sheet keeps this creek on the south side of the rails, up to the culvert at 30390
    q=np.load('/tmp/w/net/hor/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.hypot(*t.T)[:,None]
    for k,(n,w,P) in enumerate(R):
        if n!='Airline Creek':continue
        i=np.array([np.hypot(*(S-p).T).argmin() for p in P]);o=((P-S[i])*np.c_[t[i,1],-t[i,0]]).sum(1);m=(s[i]>24500)&(s[i]<30330)&(o<24)&(np.abs(o)<60);P=P+np.c_[t[i,1],-t[i,0]]*np.where(m,24-o,0)[:,None];R[k]=(n,w,np.c_[gf(P[:,0],2,mode='nearest'),gf(P[:,1],2,mode='nearest')])
    pickle.dump(R,open('/tmp/w/net/hor/streams2.pkl','wb'));print([(r[0],len(r[2])*8) for r in R])

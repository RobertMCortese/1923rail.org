"""Water between Watsonville Junction and Pacific Grove, read off the 1912 to 1917 sheets."""
import pickle,sys;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
N=[('Elkhorn Slough',9,[(20.6,-32.15),(21.8,-32.1),(22.85,-31.95),(23.05,-31.2),(23.2,-30.4),(23.42,-29.75)]),
('Upper Elkhorn Slough',6,[(23.42,-29.75),(23.28,-29.3),(22.85,-29.08),(22.3,-28.9),(21.95,-28.45),(21.75,-27.9),(21.75,-27.35)]),
('Carneros Creek',1.2,[(21.95,-27.25),(22.2,-27.38),(22.5,-27.6),(22.75,-27.15),(23.0,-27.05),(23.6,-26.95),(24.4,-26.75),(25.6,-27.0)]),
('Elkhorn marsh creek',1.,[(23.4,-29.4),(23.72,-29.62),(23.88,-29.72),(24.15,-29.45)]),
('Elkhorn south creek',1.,[(23.0,-32.05),(23.38,-32.5),(23.65,-32.8)]),
('Moro Cojo Slough',1.6,[(20.7,-33.85),(21.1,-33.95),(21.7,-34.0),(22.0,-34.35),(22.35,-34.85),(22.6,-34.92),(22.9,-35.4),(23.3,-35.9),(23.8,-36.35),(24.3,-36.3)]),
('Tembladero Slough',2.4,[(20.0,-36.75),(21.4,-37.15),(22.05,-37.5),(22.3,-37.9),(22.6,-38.6),(22.9,-38.9),(23.4,-39.0),(23.8,-38.98),(24.2,-38.9),(24.7,-38.6)]),
('Nashua slough',1.2,[(21.15,-39.65),(21.45,-38.35),(21.9,-38.9),(21.82,-39.6),(22.5,-39.75)]),
('Salinas River',9,[(18.3,-39.9),(19.3,-40.3),(19.8,-41.0),(20.1,-41.3),(20.6,-41.4),(21.1,-41.3),(21.4,-41.6),(21.4,-42.6),(21.7,-43.3),(22.1,-43.5),(22.7,-43.35),(23.2,-43.7),(23.3,-44.2)]),
('Laguna del Rey',7,[(13.28,-55.25),(13.42,-55.4),(13.55,-55.7),(13.75,-55.95)]),
('Canyon del Rey Creek',.4,[(13.75,-55.95),(14.4,-56.45),(15.2,-57.05)]),
('El Estero',5,[(10.62,-56.5),(10.78,-56.12),(11.12,-56.12),(11.3,-56.6)])]
STRAIGHT={'Laguna del Rey','El Estero'}   # made smaller since: drawn by hand after the old sheet
if __name__=='__main__':
    import numpy as np
    from scipy.interpolate import splprep,splev
    from scipy.ndimage import gaussian_filter1d as gf
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(L.one,[q for q in N if q[0] not in STRAIGHT]))
    for n,w,P in [q for q in N if q[0] in STRAIGHT]:
        P=np.array(P)*1000;t,_=splprep(P.T,s=0,k=2);q=np.array(splev(np.linspace(0,1,400),t)).T;c=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=np.arange(0,c[-1],8);R.append((n,w,np.c_[np.interp(u,c,q[:,0]),np.interp(u,c,q[:,1])]))
    R=[(n,w,np.c_[gf(P[:,0],8 if w>5 else 2,mode='nearest'),gf(P[:,1],8 if w>5 else 2,mode='nearest')]) for n,w,P in R]
    R+=[q for q in pickle.load(open('/tmp/w/loop/streams2.pkl','rb')) if q[0]=='Pajaro River']
    pickle.dump(R,open('/tmp/w/net/mty/streams2.pkl','wb'));print([(r[0],len(r[2])*8) for r in R])

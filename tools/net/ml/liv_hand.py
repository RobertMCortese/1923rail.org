"""Roads in the corner the 1916 Midway sheet leaves blank, after the 1942 Altamont sheet, without the highway of 1938."""
import pickle,numpy as np
F='/tmp/w/net/liv/roads.pkl';R,H=pickle.load(open(F,'rb'))
W=[[(25.8,68.34),(25.94,68.43),(26.09,68.55),(26.17,68.66),(26.23,68.74),(26.26,68.88),(26.36,69.01),(26.54,68.99),(26.68,68.92),(26.81,68.81),(26.98,68.74),(27.12,68.79),(27.29,68.83),(27.46,68.81),(27.7,68.76),(27.84,68.79),(27.97,68.9),(28.04,68.98),(28.05,69.2),(28.09,69.39),(28.18,69.56),(28.27,69.66),(28.37,69.82),(28.48,70.06),(28.49,70.3),(28.49,70.52),(28.58,70.67),(28.7,70.79),(28.82,70.87),(28.98,70.94),(29.16,71.09),(29.34,71.22),(29.37,71.34),(29.44,71.42),(29.57,71.45),(29.7,71.47),(29.86,71.465),(29.93,71.43),(30.0,71.33),(30.13,71.27),(30.26,71.24),(30.42,71.15),(30.59,71.19),(30.84,71.24),(31.23,71.25),(31.43,71.3),(31.65,71.31),(32.02,71.3)],
[(31.9,71.32),(32.02,71.3),(32.47,71.0),(32.7,70.89),(33.2,70.8),(33.7,70.8),(34.1,71.0),(34.6,71.26),(35.3,71.17),(35.6,71.35),(36.0,71.65)],
[(39.3,67.86),(38.5,67.92),(37.6,67.92),(36.6,67.91),(35.7,67.9)],[(38.05,68.3),(38.0,68.65),(37.75,69.0),(37.62,69.4),(37.6,70.25),(37.3,70.9)]]
def dens(p):
    p=np.array(p)*1000.;c=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.arange(0,c[-1],6.);from_=[np.interp(u,c,p[:,i]) for i in(0,1)]
    from scipy.ndimage import gaussian_filter1d as g;return np.c_[g(from_[0],6,mode='nearest'),g(from_[1],6,mode='nearest')]
# chains: tie marks of the railways, land grant lines and lettering read as rows of squares, away from the towns
from scipy.spatial import cKDTree
L=np.load('/tmp/w/net/liv/line.npz');TW=[(29875,1500),(68295,1500),(85645,750),(100415,3300),(73435,330),(92975,420),(43020,350),(20175,1200),(11790,700),(1415,900)]
P=H[:,:2];town=np.zeros(len(H),bool)
for a,r in TW:c=L['S'][int(a//5)];town|=np.hypot(*(P-c).T)<r
dt=cKDTree(L['S']).query(P)[0];t=cKDTree(P);bad=(dt<70)&~town
for i in np.flatnonzero(~town):
    k=[j for j in t.query_ball_point(P[i],110) if j!=i]
    if len(k)<3:continue
    v=P[k]-P[i];a=np.arctan2(v[:,1],v[:,0])%np.pi
    for b in a:
        if (np.abs((a-b+np.pi/2)%np.pi-np.pi/2)<.1).sum()>=4:bad[i]=True;break
print('false squares',bad.sum(),'of',len(H));H=H[~bad];R+=[('road',5.6,dens(w)) for w in W];pickle.dump((R,H),open(F,'wb'));print(len(R))

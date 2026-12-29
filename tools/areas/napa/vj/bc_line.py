"""Southern Pacific, Felton to Boulder Creek in 1923: OpenHistoricalMap's track, chained; the first 200 m run beside the ride's main line at the Felton depot."""
import sys;sys.path[:0]=['/work/net','/tmp/w/net/bc']
from pts import W
from sar_line import make
import numpy as np
ids=[200444363,200444364,200444365]+[200444390,200444393,200444392,200444391,200446467,200446470,200446469,200446468,200446471,200446472,200446473,200446476,200446475,200446474,200446477,200446478,200446479,200446480,200446481]
P=[(-5480.2,-6745),(-5480.4,-6640),(-5483,-6560)]
for q in W[200444363][1:]:P.append(tuple(q))
P+=[tuple(W[200444364][1]),tuple(W[200444365][1]),(-5650,-6289)];BR=[]
for i in ids[3:]:
    w=W[i]
    if np.hypot(*(w[0]-P[-1]))>np.hypot(*(w[-1]-P[-1])):w=w[::-1]
    g=np.hypot(*(w[0]-P[-1]))
    if g>1 and i!=200444390:print('gap',i,round(g))
    if len(w)==2 and np.hypot(*(w[1]-w[0]))>8:BR.append((i,w[0].round().tolist(),w[1].round().tolist(),round(float(np.hypot(*(w[1]-w[0]))))))
    P+=[tuple(q) for q in (w[1:] if g<1 else w)]
# past Brackney OpenHistoricalMap crosses the river twice, but santacruztrains.com lists no bridge here and the elevation data show the old bench on the cliff outside the bend
D_=[(-7300+a/1.5,-3500-b/1.5) for a,b in((1010,1212),(900,1132),(810,1084),(746,1030),(716,980),(701,925),(694,860),(688,790),(662,716),(618,645),(580,590),(552,530),(540,470),(524,390),(490,300),(450,215),(405,145))]
i_=max(k for k,p in enumerate(P) if np.hypot(p[0]+6605,p[1]+4336)<3);j_=min(k for k,p in enumerate(P) if p[1]>-3585 and p[0]<-6900);P=P[:i_+1]+D_+P[j_:];BR=[b for b in BR if b[0] not in(200444393,200444391)]
if __name__=='__main__':
    for i in(200446481,200446482,200446487,200446486,200446485,200446484,200446483):print(i,W[i].round().astype(int).tolist())
    print('bridges',BR);S,u=make(P,'bcr');
    def at(x,z):
        d=np.hypot(S[:,0]-x,S[:,1]-z);return int(u[d.argmin()]),round(d.min())
    from pts import T,OX,OZ
    for n,la,lo in(('Bonny Brae',37.0582,-122.0755),('Brackney',37.0685,-122.0786),('Glen Arbor',37.0744,-122.0814),('Phillipshurst',37.1012,-122.0996),('Filbert',37.1165,-122.1172)):
        X,Z=T.transform(lo,la);print(n,at(X-OX,Z-OZ))
    print('mi',u[-1]/1609.34)
    for i,a,b,l in BR:print(i,at(*a),at(*b),l)

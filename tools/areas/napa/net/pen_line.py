"""Southern Pacific, San Jose - San Francisco by the Bayshore Cutoff of 1907: the 'spm' line to metre 5660, then OpenHistoricalMap's tracks as they lay in 1923
(the old curve at Visitacion Point with its tunnel, given up in 1956), and the approach to Third and Townsend off the 1947 sheet."""
import json,numpy as np
from lpmap import T,OX,OZ
from scipy.ndimage import gaussian_filter1d as g1
from scipy.interpolate import splprep,splev
W={}
for e in json.load(open('/tmp/w/net/pen/overpass-api.openhistoricalmap.org.json'))['elements']:
    if e['type']=='way':X,Z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);W[e['id']]=np.c_[X,Z]-(OX,OZ)
M=np.load('/tmp/w/net/spm/line.npz')['S']   # its last six points are unevenly spaced: spaced afresh here
ID=[200228229,200228228,199585557,199793630,199601392,198540858,200011728,199446953,200207361,200207360,200207358,200207359,199446951,199446946,199446950,199446947,199446952,199446968,199446969,199446970,199446966]
M=M[:-6];P=[M[-1]]
for i in ID:
    w=W[i];w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1]
    if i==200228229:w=w[w[:,0]<4650]
    print(i,'gap',np.hypot(*(w[0]-P[-1])).round(1));P+=[p for p in w if np.hypot(*(p-P[-1]))>8]
P=np.array(P);u=np.array([-35392.,74082])-P[-2];end=np.array([-35178.,74222]);P=np.vstack([P[:-1],[-35500,73968],[-35392,74072],[-35292,74140],end])
def dens(P,st):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c,P[:,0]),np.interp(u,c,P[:,1])]
A=dens(np.vstack([M,P[1:]]),5.);B=A.copy()
for k in(0,1):B[:,k]=g1(A[:,k],9,mode='nearest')
B[-1]=end;S=dens(B,5.);k=np.hypot(*(S-M[-1]).T).argmin();i=np.arange(len(S));n=len(M)
# their points stay exactly as they are; what is left over at the join fades out over 600 m
off=M[-1]-S[k];R=S[k:]+off*np.exp(-(np.arange(len(S)-k)*5/250.)**2)[:,None];S=dens(np.vstack([M[-1:],R[1:]]),5.);S=np.vstack([M,S[1:]]);s=np.arange(len(S))*5.
t=np.gradient(S,axis=0);h=np.unwrap(np.arctan2(*t.T));kk=np.abs(g1(np.gradient(h,5),3));print('len',s[-1],'miles',s[-1]/1609.344,'min radius',1/kk.max(),'at',s[kk.argmax()])
r=np.flatnonzero(np.diff(np.r_[0,(kk>1/450.).astype(int),0]));print('sharp',[(int(s[a]),int(s[b-1]),int(1/kk[a:b].max())) for a,b in zip(r[::2],r[1::2])])
print('join step',np.hypot(*np.diff(S[n-4:n+5],axis=0).T).round(3),'heading',np.degrees(h[n-5:n+20:3]).round(2))
for nm in('200207360','199446946','199446947','199446968','199446970'):
    w=W[int(nm)];j=sorted(int(np.hypot(*(S-w[e]).T).argmin())*5 for e in(0,-1));print('tunnel',nm,j)
np.savez('/tmp/w/net/pen/line.npz',S=S,s=s);json.dump(S.tolist(),open('/tmp/w/net/pen/route.json','w'))

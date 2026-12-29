"""The finished line: OpenHistoricalMap's course by Sixteenth Street Station (it lies on the track the red trains' landscape already has), the federal rail file from Emeryville to Port Costa. line.npz: S, s every 5 m."""
import numpy as np
from scipy.ndimage import gaussian_filter1d as g1
from scipy.spatial import cKDTree
from vj_line import dens,A,D
F=np.load(D+'fedline.npy');a=A[180:340];j=np.hypot(*(F-A[384]).T).argmin();e=np.flatnonzero(np.hypot(*(F-(-15700,103000)).T)<1e9)[-1]
P=np.vstack([a,F[j:]]);P=dens(P);B=P.copy()
for k in(0,1):B[:,k]=g1(P[:,k],9,mode='nearest')
S=dens(B);s=np.arange(len(S))*5.;h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));kk=abs(g1(np.gradient(h,5),4));bad=[(int(s[i]),int(1/kk[i])) for i in range(len(s)) if kk[i]>1/330.]
print('len',s[-1],'miles',s[-1]/1609.344,'sharp',bad[::8]);np.savez(D+'line.npz',S=S,s=s)
T=dict(st=6.6);m0=6.6
for n,x,z in(('16th',-26804,78526),):i=np.hypot(*(S-(x,z)).T).argmin();print(n,s[i]);s0=s[i]
N=[('Oakland (Sixteenth Street)',26.6),('Emeryville',25.0),('Shellmound',24.1),('Paraffin',23.7),('Stock Yards',23.3),('Livny',22.9),('Berkeley',21.9),('Corbin',21.0),('Fleming',20.4),('Nobel',19.9),('Vigorit',19.5),('Stege',18.0),('Richmond',16.1),('San Pablo',14.5),('Giant',12.2),('Sobrante',10.9),('Krieger',9.6),('Pinole',8.1),('Hercules',7.3),('Rodeo',5.6),('Oleum',4.8),('Tormey',4.0),('Selby',3.6),('Vallejo Junction',3.1),('Crockett',2.1),('Eckley',1.0),('Port Costa',0.0)]
for n,m in N:
    u=s0+(26.6-m)*1609.344
    if u<s[-1]:i=int(u/5);print(n,int(u),S[i].round().astype(int).tolist())
    else:print(n,int(u),'beyond the end')

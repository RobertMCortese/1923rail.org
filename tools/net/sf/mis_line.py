"""14 Mission, first landscape: the south terminal before the Ferry Building, along the Embarcadero to Mission Street, out to Seventh Street, where it runs onto the San Mateo car's track."""
from sf_lib import *
from lp_base import height
R,ry=line_of('R1');k0=48   # from s 240 on the No. 40 runs along Mission Street
a,b=R[60],R[140];t=(b-a)/np.hypot(*(b-a))
back=[a-t*q for q in np.arange(1900,0,-5)]
m0=np.array(back);d=(m0-F)@U;c=pm(-66,-201.);print('Mission at the Embarcadero',d[0],[np.dot(p-F,[-U[1],U[0]]).round(1) for p in m0[::60]])
i=np.argmin(abs(d+66+0));P=[pm(-66,-42),pm(-66,-110),pm(-66,-150)]+[m0[i]]+list(m0[i+1:])+list(R[60:191])
l=LineString(np.array(P));q=np.array([l.interpolate(e).coords[0] for e in np.arange(0,l.length,.1)])
from scipy.ndimage import gaussian_filter1d as gf
q=np.c_[gf(q[:,0],70,mode='nearest'),gf(q[:,1],70,mode='nearest')];n=int((l.length)//5);e=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
# steps of 5 m that end exactly on the other line's own points
E=float(e[np.hypot(*(q-R[170]).T).argmin()]);s=np.arange(E%5,E+1e-6,5);P=np.c_[np.interp(s,e,q[:,0]),np.interp(s,e,q[:,1])];j=np.argmin(np.hypot(*(R-P[-1]).T));print('end on R1 at',j*5,np.hypot(*(R[j]-P[-1])))
g=height(P[:,0],P[:,1]);y=gf(g,6,mode='nearest')+.15
D,jj=cKDTree(R).query(P);m=(D<.8)&(jj>62);w=np.clip((jj-62)/40,0,1)*m;y=y*(1-w)+ry[jj]*w;print('len',(len(P)-1)*5,'heights',y[::30].round(1),'grade',(np.gradient(y,5)*100).min().round(1),(np.gradient(y,5)*100).max().round(1))
T=cKDTree(P);at=lambda n:int(T.query(X('Mission',n))[1]*5)-14
st=[['Ferry Building (14 car)',40],['Mission and First',at('1st')],['Mission and Third',at('3rd')],['Mission and Fifth (14 car)',at('5th')],['Mission and Seventh (14 car)',at('7th')]];print(st)
i7=int(T.query(X('Mission','7th'))[1]);print('7th on R1',int(jj[i7])*5, 'offset base', i7*5-int(jj[i7])*5, D[i7])
save('mis',P,y,st);r=streets('mis',P);print(len(r));json.dump(dict(off=i7*5-int(jj[i7])*5),open('/tmp/w/net/mis/off.json','w'))

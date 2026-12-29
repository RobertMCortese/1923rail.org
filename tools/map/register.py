"""How far each sheet must be shifted so its printed railways fall on the ride's track. Prints metres east and north."""
import sys,json,numpy as np
from scipy.ndimage import gaussian_filter
import sheets as S
P=json.load(open('/work/project/ride/loop.json'))['parts'];pt=[p for q in P for p in q['pts']]
G=json.load(open('/work/project/bayarea/lines.geojson'))['features']
A=np.array([p[:2] for p in pt],float)
ks=sys.argv[1:] or list(S.SH)
for k in ks:
    i=S.inside(k,A[:,0],A[:,1]);a=A[i][::3]
    if len(a)<60:print(k,'too little track',len(a));continue
    if len(a)>1500:a=a[::len(a)//1500]
    r=[]
    dx=np.arange(-260,261,20.)
    for ox in dx:
        for oz in dx:
            d=255-S.sample(k,a[:,0],a[:,1],200,(ox,oz),True).max(-1);r.append((float(d.mean()),ox,oz))
    r.sort(reverse=True);b=r[0];m=np.median([q[0] for q in r]);print(k,len(a),'best',b,'median',round(float(m),1),'next',r[1:4],flush=True)

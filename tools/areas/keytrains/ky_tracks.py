"""Other tracks around the Key System lines, read off the 1915 sheets; same form as rb_tracks.py. Second tracks follow 4.4 m to the left (rb/fix.py)."""
import sys,json,os,numpy as np
P=lambda *p:list(p)
SPM=P((-27480,77806),(-27380,77900),(-27270,78020),(-27170,78122),(-27075,78210),(-26975,78318),(-26862,78442),(-26752,78598),(-26658,78742),(-26580,78880),(-26492,79030),(-26432,79203),(-26374,79402),(-26332,79602),(-26292,79802),(-26276,80000),(-26274,80200),(-26276,80400),(-26280,80600),(-26309,80800),(-26384,81000),(-26455,81237),(-26505,81487),(-26572,81737),(-26619,81956),(-26697,82331),(-26775,82675),(-26853,82956),(-26947,83237),(-27025,83581),(-27119,83956),(-27228,84362),(-27306,84784),(-27400,85200),(-27520,85650),(-27640,86100),(-27800,86600))
SF_=P((-24900,80800),(-24990,81200),(-25030,81500),(-25085,81800),(-25170,82200),(-25240,82550),(-25290,82850),(-25390,83050),(-25530,83300),(-25610,83472),(-25775,83831),(-25915,84112),(-25962,84394),(-25990,84800),(-26009,85175),(-26072,85362),(-26181,85675),(-26306,85956),(-26400,86331),(-26494,86800),(-26560,87200))
T_=[('main line',{'second':1},SPM,(0,)),('main line sidings',{},SPM[14:27],(-9,-14)),
('Key Route yard',{},P((-26060,79848),(-25990,79874),(-25870,79920),(-25750,79968),(-25600,80018),(-25480,80052),(-25340,80078)),(6,11,16,21,26,-10)),
('Key Route lower yard',{},P((-26240,79790),(-26160,79796),(-26050,79800),(-25890,79812)),(-6,-11,-16)),
('shop tracks',{},P((-25900,79905),(-25800,79925),(-25700,79965),(-25560,80000)),(38,)),
('Santa Fe',({'el':1} if 'KY4' in sys.argv else {}),None,(0,))]
D={l:json.load(open(f'/tmp/w/net/{l}/draw.json'))[0] for l in('kybe','kynb','kycl','kypi','kygl','kytw','sh')}
K=next((a for a in sys.argv if a.startswith('KY')),'')
def left(q,o,m,lo=0):   # push a track to at least m metres left of line o
    from shapely.geometry import LineString;q=np.array(LineString(q).segmentize(10).coords);o=np.array(o);t=np.gradient(o,axis=0);t/=np.hypot(*t.T)[:,None];d,i=cKDTree(o).query(q);v=q-o[i];r=v[:,0]*t[i,1]-v[:,1]*t[i,0];w=np.maximum(0,r+m)*(d<60);w=np.convolve(np.pad(w,6,'edge'),np.ones(13)/13,'valid');n=np.c_[t[i,1],-t[i,0]];return q-n*w[:,None]
from scipy.spatial import cKDTree
R={'KY1':('kybe',0,3500),'KY2':('kybe',3300,7200),'KY3':('kybe',6950,11040),'KY4':('kynb',6900,13115),'KY5':('kycl',6900,10995),'KY6':('kypi',6150,8605),'KY7':('kygl',5050,9000),'KY8':('kygl',8800,12550),'KY9':('kytw',6600,9435)}
T_[-1]=(T_[-1][0],T_[-1][1],[tuple(v) for v in left(SF_,D['kynb'],9.4)],(0,))
def rest(l,own,pad):   # the parts of line l that do not lie on what is drawn already
    q=np.array(D[l]);d=cKDTree(np.array(own)).query(q)[0];e=np.flatnonzero(np.diff(np.r_[0,(d>pad).astype(int),0]));return [q[a:b] for a,b in zip(e[::2],e[1::2]) if b-a>20]
if K:
    l,a,b=R[K];own=D[l][a//5:b//5+1]
    for o in [l]+[x for x in D if x!=l]:
        for q in rest(o,own,1.5 if o==l else 6.):
            T_.append((o+' line',{'el':1} if K=='KY3' and o=='sh' else {'second':1},[tuple(v) for v in q[::3]],(0,-4.4) if K=='KY3' and o=='sh' else (0,)));own=own+q.tolist()
if __name__=='__main__':
    for t in T_:print(t[0],len(t[2]),t[2][0],t[2][-1])

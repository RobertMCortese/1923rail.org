"""Davenport line, second look at the roads: the coast road runs through instead of stopping, Davenport's own streets as on the sheet, a path to the depot, and contour lines and warehouse sidings that had been read as roads taken out."""
import json,numpy as np
R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) else lp;q=[p for p in P if p.get('key')=='D1'][0];dx,dz=q['dx'],q['dz']
t=json.load(open(R+'townD1.json'))
if t.get('v2'):raise SystemExit('already done')
A=lambda L:[(-17300+1.4*x,-10300-1.4*y) for x,y in L];D=lambda L:[(-18600+1.2*x,-9200-1.2*y) for x,y in L];C=lambda L:[(-8400+1.3*x,-15300-1.3*y) for x,y in L]
r=t['roads'];drop={108,109,110,111,173,174,175,176,87,93,97 and 93,285,301,302,303,304,307,308,317,318,319,195,247,114,115}|set(range(177,186))
for i in range(186,300):
    a=np.array(r[i]['p'])+[dx,dz]
    if i not in(204,205,253,292,296,297,298,243,256,282,278,266,293) and a[:,0].min()>-13480 and a[:,0].max()<-12540 and a[:,1].max()<-12100 and a[:,1].min()>-13400:drop.add(i)
keep=[v for i,v in enumerate(r) if i not in drop]
def dens(a,s=6.):
    a=np.array(a,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]
    for _ in range(3):  # round the corners a little
        b=[a[0]]
        for i in range(len(a)-1):b+=[a[i]*.8+a[i+1]*.2,a[i]*.2+a[i+1]*.8]
        a=np.array(b+[a[-1]])
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];n=max(2,int(c[-1]/s)+1);u=np.linspace(0,c[-1],n);return np.c_[np.interp(u,c,a[:,0]),np.interp(u,c,a[:,1])]
def add(a,w=5.2):keep.append({'k':'road','w':w,'p':[[round(x-dx,1),round(z-dz,1)] for x,z in dens(a)]})
coast=np.array(r[113]['p'])+[dx,dz];print('coast road starts',coast[0])
hw=A([(1100,1068),(1000,950),(880,815),(720,630),(660,580),(570,515),(470,455),(300,350),(160,265)])+D([(1180,1166),(1110,1122),(1050,1078),(960,985),(880,895),(860,872),(780,785),(650,640),(560,560),(400,370),(318,268),(262,190),(235,140),(200,95),(120,45),(80,0)])
add([tuple(coast[0])]+A([(1180,1157)])+hw,5.6)
add(A([(1100,1068),(1170,1025),(1205,1000),(1228,955),(1262,935)])+[(-15471,-11484)])          # up San Vicente's neighbour, Molino Creek road
add(A([(1262,935),(1272,1050),(1305,1130)])+[(-15472,-11897)],4.4)
add(A([(185,281),(120,252),(114,215),(124,170),(150,167),(200,185),(270,200),(385,236),(440,258)]))   # San Vicente Street and the loop by the plant's side
add(A([(228,310),(262,285),(300,215),(318,188)]));add(A([(300,345),(330,295),(386,236),(388,225),(377,172)]));add(A([(150,262),(185,196)]),4.4);add(A([(268,310),(295,262),(325,215)]),4.4);add(A([(200,185),(240,190),(290,155),(312,158),(318,188)]),4.4)
add([(-17229,-10637),(-17212,-10612),(-17192,-10597)],3.4)                       # from the depot to the coast road
add(C([(800,690),(808,730),(805,770)]),4.4)
t['roads']=keep;t['v2']=1;json.dump(t,open(R+'townD1.json','w'),separators=(',',':'));print(len(r),len(keep))

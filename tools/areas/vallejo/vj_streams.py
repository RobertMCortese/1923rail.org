"""Creeks along the shore line, waypoints read off the 1901 to 1916 sheets by eye, mouth first; the course between them follows the blue line and the valley floor."""
import re,os
from shore_vj import A,B,C,D
E=lambda *p:[(-29500+6.5*x,87500-6.5*y) for x,y in p]
import numpy as np
src=open('/work/net/pen_streams.py').read();src=src.replace('import shore\n','').replace("os.environ['LINE']='pen'","");i=src.index('N=[');j=src.index('S_=8.')
m=src.index("if __name__=='__main__'");exec(src[:i]+src[j:m])
import vjmap
TIDE=('slough','mouth')
km=lambda q:[(x/1000,z/1000) for x,z in q]
N=[('Codornices Creek',.6,km(E((228,192),(250,190),(272,190),(290,213),(330,198),(362,168)))),
('Cerrito Creek',.8,km(A((1195,1158),(1240,1152),(1280,1150),(1320,1130),(1390,1150),(1450,1150),(1560,1120)))),
('Stege slough',1.0,km(A((1015,918),(1050,870),(1045,835)))),
('Wildcat Creek',.8,km(B((230,1160),(300,1165),(340,1145),(400,1105),(470,1090),(530,1078),(600,1065),(680,1055),(740,1070),(810,1105),(850,1140),(865,1190),(890,1220),(940,1240),(985,1255),(1040,1290)))),
('San Pablo Creek',1.0,km(B((180,958),(225,940),(290,955),(335,990),(400,965),(470,940),(530,955),(610,985),(640,1015),(680,1025),(740,1045),(780,1055),(840,1070),(900,1060),(980,1050),(1040,1055),(1100,1010)))),
('Garrity Creek',.6,km(B((965,262),(965,290),(1010,330),(1060,390)))),
('Pinole Creek',1.1,km(C((1075,575),(1130,650),(1180,700),(1215,800),(1205,905),(1240,1000),(1290,1110),(1380,1190),(1500,1230)))),
('Refugio Creek',.8,km(C((1235,412),(1250,440),(1300,470),(1350,490),(1400,520),(1440,530),(1520,520),(1590,500)))),
('Rodeo Creek',.9,km(C((1540,12),(1552,60),(1550,100),(1580,170),(1600,240),(1640,330),(1660,390)))),
('Canada del Cierbo',.7,km(D((262,322),(290,370),(340,410),(430,500),(500,560),(560,610),(640,625)))),
('Edwards Creek',.6,km(D((706,190),(716,240),(730,290),(725,400),(760,470),(830,560),(920,580)))),
('Bull Valley Creek',.6,km(D((1425,385),(1380,412),(1330,410),(1250,440),(1220,480),(1180,520))))]
if __name__=='__main__':
    q=np.load('/tmp/w/net/vj/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S);O=[]
    with ProcessPoolExecutor(2) as ex:R=list(ex.map(one,N))
    for nm,w,P in R:
        P2,sc=push(nm,w,P,S,s,t,tr);d,_=tr.query(P2);print(nm,len(P2)*8,'crosses at',sc,'nearest',d.min().round());O.append((nm,w,P2))
    pickle.dump(O,open('/tmp/w/net/vj/streams2.pkl','wb'))

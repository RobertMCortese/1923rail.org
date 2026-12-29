"""Creeks between Monta Vista and Congress Junction, read off the 1943 sheet."""
import os;os.environ['MODERN']='la'
import pickle,sys,numpy as np;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
K=lambda *p:[(a/1000,b/1000) for a,b in p]
PX=lambda *p:[((-5900+a*4.5)/1000,(24700-b*4.5)/1000) for a,b in p]
N=[('Calabazas Creek',.7,PX((430,1420),(500,1290),(530,1180),(600,1060),(594,962),(650,895),(720,820),(735,750),(780,650),(820,600),(880,570),(885,480),(965,370),(1040,180))),
('Prospect Creek',.4,PX((235,815),(350,797),(440,850),(500,882),(592,960))),
('Regnart Creek',.4,PX((120,640),(240,663),(305,610),(420,520),(480,475),(545,455),(650,450))),
('Rodeo Creek',.4,PX((570,1390),(620,1310),(635,1220),(685,1160),(680,1110),(738,1042),(770,985),(825,930))),
('Saratoga Creek',.9,PX((950,1420),(1010,1340),(1060,1285),(1090,1250),(1130,1220),(1170,1170),(1190,1050),(1230,960),(1240,830),(1345,700),(1380,600),(1370,480)))]
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(L.one,N))
    pickle.dump(R,open('/tmp/w/net/cjn/streams2.pkl','wb'));S=np.load('/tmp/w/net/cjn/line.npz')['S']
    for r in R:
        d=np.hypot(r[2][:,None,0]-S[None,:,0],r[2][:,None,1]-S[None,:,1]);i,j=np.unravel_index(d.argmin(),d.shape);print(r[0],len(r[2]),r[2][0].round(),r[2][-1].round(),'nearest',d.min().round(1),'at',j*5)

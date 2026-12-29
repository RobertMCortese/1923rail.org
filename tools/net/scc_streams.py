"""The San Lorenzo above the Water Street bridge, Branciforte and Carbonera Creeks, read off the 1954 sheets."""
import os;os.environ['MODERN']='sc'
import pickle,sys,numpy as np;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
K=lambda *p:[(a/1000,b/1000) for a,b in p]
N=[('San Lorenzo River',4.2,K((-1870,-14160),(-1960,-13920),(-2020,-13720),(-2120,-13430),(-2200,-13150),(-2290,-12950),(-2420,-12800),(-2580,-12700),(-2680,-12500),(-2720,-12320),(-2900,-12180),(-2960,-12000),(-2930,-11830))),
('Branciforte Creek',.8,K((-1690,-14650),(-1540,-14580),(-1440,-14430),(-1300,-14345),(-1240,-14200),(-1240,-14050),(-1330,-13940),(-1290,-13820),(-1345,-13730),(-1230,-13640),(-1100,-13590),(-990,-13420),(-950,-13260),(-935,-13150),(-920,-13040),(-960,-12900),(-880,-12720),(-770,-12580),(-790,-12420),(-720,-12250),(-560,-12080),(-520,-11920),(-330,-11900),(-150,-11900))),
('Carbonera Creek',.6,K((-950,-13260),(-1050,-13150),(-1085,-13000),(-1060,-12850),(-1010,-12700),(-1130,-12480),(-1200,-12250),(-1290,-12000),(-1330,-11850)))]
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:R=list(ex.map(L.one,N))
    old=[r for r in pickle.load(open('/tmp/w/loop/streams2.pkl','rb')) if r[0] in('San Lorenzo River','Woods Lagoon','Schwans Lagoon')]
    q=[r for r in old if r[0]=='San Lorenzo River'][0][2];q=q if q[0,1]<q[-1,1] else q[::-1];n=R[0][2];i=int(np.hypot(*(q-n[0]).T).argmin());q=np.vstack([q[:max(1,i-3)],n]);R[0]=('San Lorenzo River',4.2,q);O=R+[r for r in old if r[0]!='San Lorenzo River']
    for k in('ocl','lav'):pickle.dump(O,open(f'/tmp/w/net/{k}/streams2.pkl','wb'))
    print([(r[0],len(r[2]),r[2][0].round(),r[2][-1].round(),np.hypot(*np.diff(r[2],axis=0).T).max().round(1)) for r in O])

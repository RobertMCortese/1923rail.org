"""Creeks on the way to Alum Rock: read off the 1953 sheets on the valley floor, off the 2020 lidar survey in the canyon."""
import pickle,sys,numpy as np;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from scipy.ndimage import gaussian_filter1d as gf,map_coordinates,gaussian_filter
from concurrent.futures import ProcessPoolExecutor
K=lambda *p:[(a/1000,b/1000) for a,b in p]
N=[('Coyote River',3.0,K((10300,29330),(10520,29150),(10820,28920),(11010,28620),(11060,28200),(11020,27850),(11020,27500),(11060,27150),(11060,26700),(11120,26480),(11330,26380))),
('Upper Penitencia Creek',.9,K((10520,29150),(10830,29560),(10960,29650),(11210,29480),(11740,29390),(12030,29470),(12120,29640),(12140,30000),(12190,30350),(12400,30480),(12500,30650),(12640,30820),(12790,31080),(12950,31270),(13130,31470),(13400,31520),(13560,31600))),
('Miguelita Creek',.4,K((11060,27880),(11230,27750),(11420,27950),(11700,28210),(11920,28360),(12060,28220),(12220,28095),(12800,28070),(13010,27850)))]
C=np.array([(13560,31600),(13690,31668),(13860,31748),(14050,31822),(14200,31852),(14330,31880),(14450,31945),(14600,32040),(14700,32110),(14800,32120),(14900,32160),(14960,32225),(15030,32272),(15190,32272),(15240,32300),(15190,32400),(15235,32470),(15300,32500),(15395,32452),(15410,32372),(15500,32300),(15600,32250),(15690,32215),(15770,32165),(15815,32225),(15860,32170),(15900,32120),(16050,32105),(16180,32060),(16300,32125),(16450,32195),(16600,32240),(16680,32380),(16760,32492),(17000,32492),(17150,32440),(17400,32450),(17700,32500),(17735,32600),(17765,32690)],float)
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:R=list(ex.map(L.one,N))
    a=np.load('/tmp/w/net/sjs/la.npy');b=np.load('/tmp/w/net/sjs/lb.npy');A=np.full((800,3400),np.nan);A[:,:1800]=a;A[:,1600:]=b;A=gaussian_filter(A,1.5)
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))];u=np.arange(0,c[-1],8.);P=np.c_[np.interp(u,c,C[:,0]),np.interp(u,c,C[:,1])]
    o=np.arange(-26,27,2.)
    for _ in range(3):   # the lowest line across, kept smooth
        t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];n_=np.c_[t[:,1],-t[:,0]];Q=P[:,None]+n_[:,None]*o[None,:,None];h=map_coordinates(A,[32700-Q[...,1],Q[...,0]-14500],order=1,mode='nearest')+(o/26)**2*.6;d=gf(o[h.argmin(1)],1.5,mode='nearest');P=P+n_*(d*(P[:,0]>14560))[:,None];P=np.c_[gf(P[:,0],1.2,mode='nearest'),gf(P[:,1],1.2,mode='nearest')]
    P=P[(P[:,1]<32690)]
    i=[r[0] for r in R].index('Upper Penitencia Creek');q=R[i][2];up=q if np.hypot(*(q[-1]-P[0]))<np.hypot(*(q[0]-P[0])) else q[::-1];R[i]=(R[i][0],.9,np.vstack([up,P[1:]]))
    old=[r for r in pickle.load(open('/tmp/w/loop/streams2.pkl','rb')) if r[0] in('Coyote River','Guadalupe River','Los Gatos Creek')]
    j=[r[0] for r in R].index('Coyote River');q=R[j][2];O=[r[2] for r in old if r[0]=='Coyote River'][0];k=(O[:,1]<26440)&(O[:,1]>23000)&(O[:,0]>9000)
    print('coyote',q[0],q[-1],O[k][:2],O[k][-1],np.hypot(*np.diff(O[k],axis=0).T).max())
    pickle.dump(R+[r for r in old if r[0]!='Coyote River'],open('/tmp/w/net/sjs/streams_a.pkl','wb'));print([(r[0],len(r[2]),r[2][0].round(),r[2][-1].round()) for r in R])
    A_=pickle.load(open('/tmp/w/net/sjs/streams_a.pkl','rb'));O=O[k];q=[r for r in A_ if r[0]=='Coyote River'][0][2];i=np.hypot(*(q-O[0]).T).argmin();A_=[(r[0],r[1],np.vstack([q[:i-2],O])) if r[0]=='Coyote River' else r for r in A_];pickle.dump(A_,open('/tmp/w/net/sjs/streams2.pkl','wb'));print('joined at',q[i],np.hypot(*(q[i]-O[0])))

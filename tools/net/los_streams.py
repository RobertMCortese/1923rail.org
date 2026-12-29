"""Creeks on the way to Los Altos and Palo Alto, read off the 1953 sheets."""
import os;os.environ['MODERN']='la'
import pickle,sys,numpy as np;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
K=lambda *p:[(a/1000,b/1000) for a,b in p]
N=[('Stevens Creek',1.3,K((-6210,29720),(-6000,29300),(-5664,28810),(-5650,28285),(-5496,27585),(-5685,27235),(-5860,26710),(-5825,26080),(-5760,25620),(-5685,25380),(-5470,25100),(-5356,24680),(-5510,24295),(-5685,24050),(-5580,23700),(-5335,23280))),
('Permanente Creek',.7,K((-7666,28740),(-7750,28460),(-7855,28250),(-7820,27690),(-7785,27235),(-7715,27130),(-7750,26920),(-7925,26640),(-8100,26290),(-8240,25870),(-7995,25310))),
('Adobe Creek',.9,K((-10550,33700),(-10775,33300),(-11000,32950),(-11200,32700),(-11325,32300),(-11600,32050),(-11500,31700),(-11375,31300),(-11200,31150),(-11100,30950),(-11250,30750),(-11150,30500),(-10900,30150),(-10750,29750),(-10550,29275),(-10600,28850))),
('Matadero Creek',.7,K((-12203,35140),(-12165,34960),(-12200,34720),(-12300,34540),(-12420,34517),(-12570,34600),(-12705,34615),(-12900,34577),(-13200,34510),(-13350,34450))),
('Calabazas Creek',.6,K((860,26990),(300,26290),(-85,25870),(-470,24960),(-750,24400),(-1065,24050),(-1275,23700),(-1520,23280))),
('Saratoga Creek',.9,K((1455,25240),(860,24680),(300,24470),(230,23980),(90,23560),(125,23140)))]
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(L.one,N))
    pickle.dump(R,open('/tmp/w/net/los/streams2.pkl','wb'));S=np.load('/tmp/w/net/los/line.npz')['S']
    for r in R:
        d=np.hypot(r[2][:,None,0]-S[None,:,0],r[2][:,None,1]-S[None,:,1]);i,j=np.unravel_index(d.argmin(),d.shape);print(r[0],len(r[2]),r[2][0].round(),r[2][-1].round(),'nearest',d.min().round(1),'at',j*5)

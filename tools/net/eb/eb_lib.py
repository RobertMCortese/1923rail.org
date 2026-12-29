"""The East Bay's streets on the ride's grid. S: today's names (one name each, loose pieces folded in); names of 1923 for signs in OLD."""
import sys;sys.path.insert(0,'/work/net');sys.path.insert(1,'/work/net/sf')
import json,os,re,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
SRC='/tmp/w/net/eb/';_S=json.load(open(SRC+'streets.json'));S={}
_suf=('Ave','St','Blvd','Way','Rd','Ter','Pl','Dr')
def _canon(n):
    if n in('E 12th','E 14th','E 18th','E 16th','E 21st'):return n+' St'
    if n=='Broadway' or n.split()[-1] in _suf:return n
    c=[n+' '+q for q in _suf if n+' '+q in _S];return c[0] if len(c)==1 or c and n in('Telegraph','Grand','Foothill','Martin Luther King Jr') else n
def _alam(l):
    x,z=np.mean(l,0);return x<-20200 and z<75750-(x+27500)*.3 or x>=-20200 and x<-18600 and z<71300
for n,v in _S.items():S.setdefault(_canon(n) if not n.startswith('Martin L') else 'Martin Luther King Jr Way',[]).extend([l for l in v if len(l)>1 and not _alam(l)])
S={n:v for n,v in S.items() if v}
from sf_lib import smooth,right,line_of,save

# streets and own ways that are not there today
def _tr(x0,z1,m,*p):return [(x0+m*a,z1-m*b) for a,b in p]
_a,_=line_of('I4');_b,_=line_of('I3')
S['East 14th']=[[tuple(p) for p in _b],[tuple(p) for p in _a[:1112]]];S['the dam']=[[tuple(p) for p in _a[1106:1200]]];S['Twelfth']=[[tuple(p) for p in _a[1180:]]]
S['Leona way']=[_tr(-19700,76000,2.6,(700,300),(722,286),(750,280),(775,283),(800,290),(835,305),(870,325),(900,350),(930,370),(960,387),(990,400),(1025,405),(1060,405),(1130,396),(1200,395),(1240,403),(1275,414),(1305,415),(1322,402),(1318,378),(1303,352),(1285,325),(1268,292),(1250,262))]

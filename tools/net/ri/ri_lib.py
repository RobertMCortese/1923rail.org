"""The East Bay's streets on the ride's grid. S: today's names (one name each, loose pieces folded in); names of 1923 for signs in OLD."""
import sys;sys.path.insert(0,'/work/net');sys.path.insert(1,'/work/net/sf')
import json,os,re,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
SRC='/tmp/w/net/ri/';_S=json.load(open(SRC+'streets.json'));S={}
_suf=('Ave','St','Blvd','Way','Rd','Ter','Pl','Dr')
def _canon(n):
    if n in('E 12th','E 14th','E 18th','E 16th','E 21st'):return n+' St'
    if n=='Broadway' or n.split()[-1] in _suf:return n
    c=[n+' '+q for q in _suf if n+' '+q in _S];return c[0] if len(c)==1 or c and n in('Telegraph','Grand','Foothill','Martin Luther King Jr') else n
def _alam(l):
    x,z=np.mean(l,0);return x<-20200 and z<75750-(x+27500)*.3 or x>=-20200 and x<-18600 and z<71300
for n,v in _S.items():S.setdefault(_canon(n) if not n.startswith('Martin L') else 'Martin Luther King Jr Way',[]).extend([l for l in v if len(l)>1])
S={n:v for n,v in S.items() if v}
from sf_lib import smooth,right,line_of,save

# streets of 1923 that are not there today, read off the 1915 survey sheet
S['Macdonald Ave']=S['Macdonald Ave']+S.pop('W Macdonald Ave',[]);S['Ohio Ave']=S['Ohio Ave']+S.pop('W Ohio Ave',[]);S['6th St']=[l for l in S['6th St'] if l[0][0]<-32000];S['8th St']=[l for l in S['8th St'] if l[0][0]<-32000];S['Lincoln Ave']=[l for l in S['Lincoln Ave'] if l[0][1]>92800]
S['Garrard way']=[[(-33560,91771),(-33640,91690),(-33825,91470),(-34050,91235),(-34385,90800),(-34500,90650)]];S['Standard way']=[[(-34350,90762),(-34455,90838),(-34640,90935),(-34815,91017),(-35221,91150),(-35275,91290),(-35330,91460),(-35520,91583),(-35600,91640)]]
S['14th way']=[[(-32068,90440),(-32070,91240)]]
S['McBryde Ave']=[l for l in S['McBryde Ave'] if l[0][0]<-29880 or l[0][0]>-28500]
S['Park Avenue way']=[[(-29874.6,93077.3),(-29784.5,93112.3),(-29698.4,93145.9),(-29612.2,93180.),(-29528.8,93211.8),(-29330,93290),(-29222,93338),(-29192,93410),(-29175,93500),(-29140,93580),(-29080,93622),(-29000,93637),(-28920,93620)]]

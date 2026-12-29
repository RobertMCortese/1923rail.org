"""Stockton's streets on the ride's grid. S: today's names (one name each, loose pieces folded in); names of 1923 for signs in OLD."""
import sys;sys.path.insert(0,'/work/net');sys.path.insert(1,'/work/net/sf')
import json,os,re,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
SRC='/tmp/w/net/st/';_S=json.load(open(SRC+'streets.json'));S={}
import re
_ok=lambda l:59000<l[0][0]<69000 and 89000<l[0][1]<101500
def _canon(n):
    n=re.sub(r'^(N|S|E|W) (?=.)','',n);return {'el Dorado St':'El Dorado St','Airport Way':'Ophir St','8th St':'Eighth St'}.get(n,n)
for n,v in _S.items():
    q=[l for l in v if len(l)>1 and _ok(l)]
    if q:S.setdefault(_canon(n),[]).extend(q)
from sf_lib import smooth,right,line_of,save


# streets of 1923 that are not there today, or go another way, read off the survey sheet of 1913 and the route maps
S['Cherokee Lane']=[[(62926.3, 96340.5),(62945.0, 96288.0),(63140.0, 96629.2),(63308.8, 96921.7),(63462.5, 97199.2),(63503.8, 97353.0)]]

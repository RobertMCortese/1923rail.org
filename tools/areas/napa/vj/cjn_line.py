"""The Mayfield cutoff from Monta Vista to Congress Junction, used by the Palo Alto to Los Gatos cars; it swings onto the Saratoga line at the junction."""
import sys;sys.path.insert(0,'/work/net')
from sar_line import make
import json,numpy as np
C=np.array(json.load(open('/tmp/w/net/sar/mayfield.json')))
C=C[(C[:,1]<24450)&(C[:,1]>19080)]
P=[tuple(c) for c in C]+[(-900,19052),(-818,18972),(-775,18925),(-762,18880),(-782,18842),(-849,18769),(-903,18710),(-957,18650)]
if __name__=='__main__':
    S,u=make(P,'cjn')
    for nm,x,z in [('Monta Vista',-4800,24080),('Rainbow',-4300,22700),('Azule',-2955,20230),('Congress Junction',-820,18800)]:
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))

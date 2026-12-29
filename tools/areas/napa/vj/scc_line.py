"""Santa Cruz's two other electric car lines of 1923: the Ocean Cliff car (Mission, Younglove, Errett Circle, Woodrow: Railroad Commission decision 14596) and the Laveaga car
(Water, Morrissey, Fairmount, Pacheco: santacruztrains.com 2021/05). Corners read off the 1954 sheets, ride grid metres."""
import sys;sys.path.insert(0,'/work/net')
import numpy as np
from sar_line import make
PA=[(-1960,-14762),(-1987,-14655),(-2007,-14565),(-2032,-14470),(-2046,-14400)]       # Pacific Avenue up to the Lower Plaza
c=(-3053,-16292);R=57;ring=[(c[0]+R*np.cos(a),c[1]+R*np.sin(a)) for a in np.radians(np.linspace(148,262,9))]   # round the west side of the circle, seen from above
OC=PA+[(-2085,-14366),(-2200,-14352),(-2265,-14316),(-2330,-14304),(-2400,-14313),(-2470,-14345),(-2512,-14376),(-2620,-14487),(-2700,-14620),(-2790,-14795),(-2900,-15000),(-3000,-15192),(-3075,-15365),(-3102,-15395),(-3240,-15493),(-3290,-15560),(-3400,-15728),(-3520,-15915),(-3552,-15967),(-3110,-16255)]+ring+[(-3036,-16370),(-3030,-16480),(-3016,-16600),(-3000,-16680),(-2990,-16765),(-2976,-16860),(-2959,-16950),(-2953,-16990)]
LV=PA+[(-2025,-14352),(-1880,-14235),(-1775,-14135),(-1700,-14107),(-1560,-14062),(-1475,-14015),(-1350,-13962),(-1280,-13925),(-1090,-13888),(-1010,-13850),(-930,-13834),(-700,-13840),(-292,-13840),(-20,-13170),(62,-12975),(110,-12950),(112,-12693)]
if __name__=='__main__':
    for P,k in((OC,'ocl'),(LV,'lav')):S,u=make(P,k)

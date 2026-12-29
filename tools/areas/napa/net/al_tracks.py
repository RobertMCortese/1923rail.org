"""Other tracks around Alameda, read off the 1915 sheets; same form as rb_tracks.py"""
import os,rb_tracks as R
c=lambda *p:[(-27200+1.2*x,76000-1.2*y) for x,y in p]
T_=[('pier tracks',{},[(-29560,76296),(-29500,76282),(-29260,76222),(-28876,76134),(-28540,76034),(-28220,75946),(-27900,75866),(-27580,75778),(-27340,75706),(-27180,75672),(-26940,75663),(-26760,75664),(-26600,75668),(-26400,75670),(-25900,75680),(-25500,75678),(-25100,75672),(-25010,75655)],(-9,-14,-19,-24)),
('pier tracks south',{},[(-29560,76282),(-29500,76268),(-29260,76206),(-29100,76172)],(6,)),
('Main Street wye',{},c((560,285),(640,320),(690,365),(740,430),(775,490),(795,540)),(0,)),
('Main Street wye east',{},c((985,295),(930,305),(880,340),(830,385),(805,430),(800,480),(800,560)),(0,)),
('North shore track',{},c((580,250),(700,212),(800,180),(900,140),(1000,122),(1100,118),(1250,140),(1400,175),(1500,195))+[(-25100,75735)],(0,)),
('Alameda branch',{},[(-25010,75655),(-24960,75560),(-24940,75400),(-24900,75000),(-24850,74700),(-24825,74400),(-24790,74200),(-24740,74110),(-24660,74030)],(0,))]
if os.environ['LINE']=='fb' or 1:T_+=[q for q in R.T_ if q[0] in('Western Pacific','Southern Pacific south')]
import sys,json,numpy as np
_K=next((a for a in sys.argv if a.startswith('RB')),'')
_a=json.load(open('/tmp/w/net/al/draw.json'))[0];_f=json.load(open('/tmp/w/net/fb/draw.json'))[0]
if _K in('RB4','RB5','RB6'):
    a0,a1={'RB4':(0,6450),'RB5':(6250,12350),'RB6':(12150,18215)}[_K]
    if a0>2000:T_.append(('Alameda loop before',{'second':1},_a[(4000 if _K!='RB4' else 0)//5:a0//5:3],(0,)))
    if a1<18000:T_.append(('Alameda loop after',{'second':1},_a[a1//5::3],(0,)))
    T_.append(('Fruitvale Bridge link',{'second':1},_f[330//5::3],(0,)))
else:
    T_.append(('Alameda loop east',{'second':1},_a[4000//5:13250//5:3],(0,)));T_.append(('Alameda loop west',{'second':1},_a[13850//5::3],(0,)))

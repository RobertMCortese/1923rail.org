"""Railroads around Richmond in 1923 on the ride's grid: the Southern Pacific's main line, the Santa Fe's to Point Richmond and its line to Oakland."""
import numpy as np
from pyproj import Transformer
_t=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True)
def ll(la,lo):x,z=_t.transform(lo,la);return(x-588676,z-4107097)
W=lambda *p:[(-37000+8.*x,96000-8.*y) for x,y in p]
SP=np.array(W((624,0),(598,130),(586,290),(570,325),(575,370),(612,475),(634,505))+[(-31776,91783)]+W((700,573),(740,612),(800,668),(870,732),(905,765),(950,815),(985,870),(1030,935),(1085,1020),(1115,1065),(1135,1100),(1148,1160),(1156,1200)))
SF=np.array(W((265,842),(285,740),(312,655),(345,607),(385,560),(440,483),(490,418),(560,335),(567,300),(568,240),(576,130),(585,0)))
SO=np.array(W((385,560),(394,585))+[(-33700,91285),(-31340,91283),(-29500,91278),(-29150,91240)]+[ll(37.9253,-122.3170),ll(37.9130,-122.3085),ll(37.9026,-122.2993),ll(37.8900,-122.2937)])
R=[('sp',dict(second=1),SP),('sf',dict(second=1),SF),('sf-oakland',{},SO)]
if __name__=='__main__':
    from rv import view;view(-37000,-26500,87000,95500,8,'/tmp/w/v4.jpg',over=('none',),paths=[r[2] for r in R],sc=1)

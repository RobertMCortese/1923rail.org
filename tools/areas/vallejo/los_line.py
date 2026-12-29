"""Peninsular Railway, Meridian Corners - Cupertino - Monta Vista - Los Altos - Palo Alto in 1923: beside Stevens Creek Road (1953 sheets), then the Mayfield cutoff that it shared with Southern Pacific's steam trains, El Camino Real, and the loop at the Palo Alto station."""
import sys;sys.path.insert(0,'/work/net')
from sar_line import make
import json,numpy as np
from pyproj import Transformer
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106))
f=[f for f in json.load(open('/work/project/bayarea/lines.geojson'))['features'] if f['properties']['id']=='sp-losaltos'][0]
C=[(T.transform(*c[:2])[0]-OX,T.transform(*c[:2])[1]-OZ) for c in f['geometry']['coordinates']][::-1]
C=[c for c in C if 24300<c[1]<34860 and c[0]<-4700]
P=[(2960,24146),(1800,24127),(-2950,24048),(-4000,24031),(-4695,24021),(-4760,24037),(-4806,24095)]+C+[(-12545,34905),(-12563,34945),(-12605,34969),(-12754,35050),(-13186,35315),(-13407,35574),(-13886,36094),(-14364,36606),(-14479,36737),(-14613,36885),(-14749,37033),(-14814,37108),(-14795,37195),(-14690,37348)]
N=[('Meridian Corners',2640,24140),('Lawrence Road',290,24100),('Cupertino',-2950,24048),('Monta Vista',-4800,24080),('Homestead Road',-6090,25630),('Grant Road',-6930,26500),('Loyola',-7850,27290),('Springer Road',-8640,28030),('El Monte',-9800,29180),('Los Altos',-10480,29800),('San Antonio',-10900,30470),('Alta Mesa',-12100,32560),('Neal',-12600,33830),('Mayfield Junction',-12620,34985),('Stanford Avenue',-13400,35580),('Embarcadero',-14412,36663),('Depot',-14742,37278)]
if __name__=='__main__':
    S,u=make(P,'los')
    for nm,x,z in N:
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))

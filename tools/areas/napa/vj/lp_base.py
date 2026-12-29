"""Shared pieces for the loop landscapes: cleaned ground, streams, track height. Everything in part 1 metres."""
import sys;sys.path.insert(0,"/work");sys.path.insert(0,"/work/net");sys.path.insert(0,"/work/vj")
import json,os,numpy as np,rasterio
from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d,grey_opening,grey_closing,median_filter,uniform_filter
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106))
_d=[None]
def dem():
    if _d[0] is None:ds=rasterio.open(os.environ.get('DEM','/tmp/w/loop/dem.tif'));_d[0]=(ds.read(1),~ds.transform)
    return _d[0]
def height(X,Z):
    a,t=dem();lo,la=T.transform(np.asarray(X)+OX,np.asarray(Z)+OZ,direction='INVERSE');c,r=t*(lo,la);return map_coordinates(a,[r-.5,c-.5],order=1,mode='nearest').astype(float)
def clean(H,C):
    """Takes out narrow raised banks on flat ground: freeway ramps, levees and overpass approaches built since 1919."""
    k=int(170/C)|1;s=gaussian_filter(H,25);gz,gx=np.gradient(gaussian_filter(H,30),C);flat=np.clip((.045-np.hypot(gx,gz))/.02,0,1)
    o=gaussian_filter(grey_opening(gaussian_filter(H,.8),size=(k,k)),3);up=np.clip((H-o-.7)/.8,0,1)*flat;H=H*(1-up)+np.minimum(H,o+.3)*up
    if os.environ.get('LINE'):
        for _ in range(2):H=np.maximum(H,gaussian_filter(np.minimum(grey_closing(gaussian_filter(H,1),size=(31,31)),H+20),4)-1.6)*1.0 if False else H
    return H
# streams: name, half width in units of 7.6 m, waypoints in kilometres from mouth or downstream end to the top
ST=[
 ('San Lorenzo River',4.2,[(-.93,-15.72),(-1.0,-15.45),(-1.35,-15.2),(-1.72,-14.9),(-1.85,-14.4),(-1.95,-13.7)]),
 ('Woods Lagoon',4.5,[(-.13,-15.95),(-.1,-15.4),(-.02,-14.9),(.1,-14.3)]),
 ('Schwans Lagoon',4.,[(.62,-15.95),(.82,-15.45),(.88,-15.1),(1.05,-14.6)]),
 ('Corcoran Lagoon',4.,[(1.75,-16.15),(1.95,-15.9),(2.35,-15.75),(2.52,-15.45),(2.6,-14.7),(2.62,-13.9)]),
 ('Rodeo Gulch',.8,[(2.65,-16.4),(3.0,-16.),(3.25,-15.3),(3.4,-14.2)]),
 ('Soquel Creek',2.2,[(4.62,-14.92),(4.45,-14.6),(4.2,-14.15),(4.02,-13.6),(4.3,-13.2)]),
 ('Tannery Gulch',.6,[(5.95,-14.0),(6.05,-13.5),(6.6,-13.1)]),
 ('Borregas Creek',.6,[(6.75,-14.2),(7.25,-13.7),(7.35,-13.0)]),
 ('Aptos Creek',1.8,[(8.72,-15.12),(8.95,-14.6),(8.86,-14.1),(8.95,-13.7),(8.6,-13.0)]),
 ('Valencia Creek',1.1,[(9.08,-14.42),(9.5,-14.3),(9.9,-14.2),(10.7,-13.6)]),
 ('Gallighan Slough',1.2,[(17.62,-22.4),(17.3,-21.7),(17.0,-21.0),(16.7,-20.75)]),
 ('Harkins Slough',2.6,[(17.95,-23.85),(17.7,-23.2),(17.62,-22.4),(17.78,-21.4),(17.85,-20.4)]),
 ('Watsonville Slough',2.2,[(17.3,-24.5),(17.95,-23.85),(18.3,-23.25),(18.95,-22.85),(19.6,-22.6),(20.6,-21.95),(20.9,-21.2)]),
 ('Hanson Slough',1.4,[(18.95,-22.85),(18.65,-22.1),(18.55,-21.4)]),
 ('Struve Slough',2.,[(19.6,-22.6),(19.6,-21.9),(19.85,-21.0)]),
 ('Pajaro River',3.,[(21.0,-24.0),(21.5,-23.9),(21.95,-22.9),(22.05,-22.5),(23.05,-21.52),(23.7,-21.6),(24.7,-20.9),(25.8,-21.5),(26.2,-20.85),(27.3,-20.75),(27.75,-21.6),(28.6,-22.2),(29.5,-21.3),(30.6,-20.85),(31.3,-21.4),(31.45,-22.3),(32.05,-22.2),(31.95,-23.1),(32.75,-22.1),(33.3,-21.05),(34.2,-21.4),(34.9,-22.2),(35.9,-22.5),(36.9,-22.2),(37.7,-22.35),(38.15,-23.15),(38.6,-22.65),(39.35,-22.75),(39.55,-21.9),(39.75,-21.0),(40.4,-20.45),(41.3,-19.8),(41.3,-19.4),(42.2,-18.6)]),
 ('Salsipuedes Creek',.9,[(23.05,-21.52),(23.2,-21.1),(24.1,-20.5)]),
 ('Pescadero Creek',1.,[(37.35,-22.15),(37.42,-21.3),(36.7,-20.5),(35.4,-19.8)]),
 ('La Brea Creek',.9,[(41.22,-19.3),(40.9,-18.95),(40.55,-19.05),(40.05,-18.6),(39.2,-18.3),(38.,-18.8),(36.2,-19.2)]),
 ('Carnadero Creek',1.5,[(42.3,-16.4),(41.9,-15.0),(41.0,-14.58),(40.5,-14.1),(39.85,-13.85),(39.3,-13.4),(38.7,-13.1)]),
 ('Llagas Creek',1.1,[(38.4,-5.2),(37.2,-4.1),(36.6,-3.0),(35.5,-2.4),(34.9,-1.2),(34.3,-.62),(33.4,-.8),(32.2,-1.7)]),
 ('Coyote River',3.4,[(11.0,26.4),(11.35,25.6),(12.3,24.3),(12.75,23.5),(14.2,22.7),(15.4,21.6),(16.25,20.6),(16.55,19.45),(17.5,19.2),(18.2,18.2),(18.4,17.2),(19.1,16.45),(19.7,16.75),(20.3,16.4),(20.8,15.6),(21.0,14.8),(22.0,13.9),(22.6,13.45),(23.2,12.9),(24.1,12.8),(24.5,11.8),(25.2,10.6),(26.45,9.6),(27.0,8.7),(28.4,8.1),(30.6,7.2),(31.8,7.1)]),
 ('Guadalupe River',2.3,[(8.35,27.2),(8.6,25.95),(8.95,25.15),(9.6,24.3),(9.7,23.5),(10.05,22.7),(10.3,21.4),(10.9,19.8)]),
 ('Canoas Creek',.5,[(10.1,24.1),(11.2,23.2),(11.35,22.3),(10.8,21.0)]),
 ('Los Gatos Creek',1.6,[(8.92,25.2),(8.75,24.5),(8.6,23.7),(8.0,22.9),(7.0,21.9),(6.1,21.3),(5.4,20.2),(4.75,19.0),(4.45,17.9),(3.6,16.6),(3.0,15.3),(2.5,14.3),(2.1,13.4),(1.85,12.8),(1.55,12.2)]),
 ('San Tomas Aquinas Creek',.7,[(2.55,22.6),(2.8,21.0),(3.2,20.2),(2.5,19.0),(1.2,18.6)])]

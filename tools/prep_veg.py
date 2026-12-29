"""Turns California's vegetation map (CDFW ds3116, CC-BY) into a small plant-type image for the ride."""
import json,glob,numpy as np
from pyproj import Transformer
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
C,NX,NZ=12,500,1150;S=2
names=['grass','chaparral','redwood','douglas-fir and tanoak','bay','coast live oak','canyon oak','madrone','maple and creekside','black and valley oak','tanoak','buckeye']
def cls(m):
    t=lambda *k:any(x in m for x in k)
    if t('Acer','Alnus','Platanus','Populus','Salix'):return 8
    if t('Sequoia'):return 2
    if t('Pseudotsuga','ponderosa'):return 3
    if t('Umbellularia'):return 4
    if t('chrysolepis','wislizeni – Quercus parvula'):return 6
    if t('Arbutus'):return 7
    if t('Quercus lobata','kelloggii','douglasii'):return 9
    if t('Quercus agrifolia'):return 5
    if t('Notholithocarpus'):return 10
    if t('Aesculus'):return 11
    if t('Adenostoma','berberidifolia','Ceanothus','Arctostaphylos','Baccharis','Cercocarpus','Toxicodendron','durata','Artemisia','attenuata','sabiniana','Shrub Fragment','Salvia','Lotus'):return 1
    if t('Grassland','Herbaceous'):return 0
    return None    # towns, roads, water, planted trees: filled from the nearest natural type
im=Image.new('L',(NX*S,NZ*S),255);ht=Image.new('L',im.size,0);cv=Image.new('L',im.size,0);d=[ImageDraw.Draw(i) for i in(im,ht,cv)]
for f in glob.glob('/tmp/w/veg/p*.json'):
    for x in json.load(open(f))['features']:
        a=x['attributes'];k=cls(a['MAP_CLASS'])
        if k is None or 'rings' not in x['geometry']:continue
        h=a['STAND_HT_MN'] or 0;v=(k,int(np.clip(h,0,250)),int(np.clip(a['ABS_COVER'] or 0,0,100)))
        for g in x['geometry']['rings']:
            area=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(g,g[1:]))
            if area>0:continue                     # holes are drawn by their own polygons
            q=[((p[0]-ox)/C*S,(p[1]-oz)/C*S) for p in g]
            for dd,val in zip(d,v):dd.polygon(q,fill=val)
A,H,V=(np.array(i)[::S,::S] for i in(im,ht,cv))
i=distance_transform_edt(A==255,return_indices=True)[1];known=(A!=255)
A,H,V=(q[i[0],i[1]] for q in(A,H,V));print('natural cover known on',known.mean().round(2))
r=np.arange(NZ)[:,None]*C;lake=~known&(r>6300)&(r<11000)
A,H,V=np.where(lake,5,A),np.where(lake,40,H),np.where(lake,34,V)   # valley floor under today's reservoir: scattered oaks (an estimate)
Image.fromarray(np.dstack([A*20,H,V]).astype(np.uint8)).save('/work/ride/plants.png')
L=json.load(open('/work/ride/line.json'));x=np.array(L['x']);z=np.array(L['z']);s=np.arange(len(x))*5/1609.344
print('share of ground within 120 m of the track, by mile')
gx,gz=np.meshgrid(np.arange(NX)*C,np.arange(NZ)*C)
from scipy.spatial import cKDTree
dist,j=cKDTree(np.c_[x,z]).query(np.c_[gx.ravel(),gz.ravel()]);m=(dist<120);mile=s[j]
for a in range(0,10):
    q=m&(mile>=a)&(mile<a+1);c=np.bincount(A.ravel()[q],minlength=12)
    if c.sum():print(a,', '.join(f'{names[k]} {100*c[k]/c.sum():.0f}%' for k in np.argsort(-c)[:6] if c[k]))
pal=np.array([[222,200,120],[150,130,80],[20,70,40],[40,110,80],[140,170,60],[90,110,40],[120,130,90],[200,90,50],[240,170,40],[190,190,60],[70,90,110],[240,220,220]],np.uint8)
o=pal[A];o[dist.reshape(A.shape)<14]=[255,0,200];Image.fromarray(o[::-1]).save('/tmp/w/veg.png')

import sys,json;sys.path.insert(0,'/work/net')
import lpmap as L
from PIL import Image,ImageDraw
l=json.load(open('/tmp/w/net/smt/line.json'));out=[]
for i,(x0,x1,z0,z1) in enumerate([(-42400,-38200,60000,66700),(-39000,-34600,54600,60600),(-34800,-28700,50300,55000)]):
    S=4;im=Image.fromarray(L.warp(x0,x1,z0,z1,S,400));d=ImageDraw.Draw(im);d.line([((x-x0)/S,(z1-z)/S) for x,z in zip(l['x'],l['z'])],fill=(255,0,220),width=2);im.save(f'/tmp/w/n{i}.png')

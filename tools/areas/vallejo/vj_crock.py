"""Crockett and Valona: streets and houses off the 1:24000 sheet of 1950, because the town grew after the sheet of 1901. Only the blocks that lie close together; how many of the houses stood in 1923 is a guess (three in four are kept)."""
import os;os.environ['MODERN']='1'
from lp_vec import *
import vjmap,pickle
x0,x1,z0,z1=-21400,-18700,104300,105640
A,D,I,sk,H,d=extract(x0,x1,z0,z1);R=trace(sk,x0,z1);q=lambda *p:np.array([(-21400+2*x,105700-2*y) for x,y in p],float)
R=[r for r in R if len(r)>9];print(len(R),len(H));pickle.dump((R,H),open('/tmp/w/net/vj/crock.pkl','wb'))
from PIL import Image,ImageDraw
im=Image.fromarray(A.astype(np.uint8));g=ImageDraw.Draw(im)
for r in R:g.line([((x-x0)/S,(z1-z)/S) for x,z in r],fill=(255,0,0),width=2)
for h in H:g.point(((h[0]-x0)/S,(z1-h[1])/S),fill=(0,0,255))
im.save('/tmp/w/v4.png')

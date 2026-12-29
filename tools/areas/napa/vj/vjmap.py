"""Survey sheets of 1901 to 1916 with the traced line on them: vjmap.py OUT x0 x1 z0 z1 metres_per_pixel"""
import sys,numpy as np
import lpmap as M
import os
STEP=int(os.environ.get("STEP",200))
M.SH.update(mi=(M.U+'Mare_Island_1916.pdf',(-122.5,38,-122.25,38.25)),cq=(M.U+'Carquinez_1901.pdf',(-122.25,38,-122,38.25)))
D_='/tmp/w/net/vj/'
if os.environ.get('MODERN'):
    M.SH.clear();M.SH.update(b24=(D_+'CA_Benicia_288319_1950.pdf',(-122.25,38,-122.125,38.125)),mi24=(D_+'CA_Mare_Island_292723_1949.pdf',(-122.375,38,-122.25,38.125)),ri24=(D_+'CA_Richmond_294667_1947.pdf',(-122.375,37.875,-122.25,38)))
from PIL import Image,ImageDraw
def draw(out,x0,x1,z0,z1,S,lines):
    im=Image.fromarray(M.warp(x0,x1,z0,z1,S));d=ImageDraw.Draw(im)
    for P,c,lab in lines:
        q=[((x-x0)/S,(z1-z)/S) for x,z in P];d.line(q,fill=c,width=1)
        if lab:
            for i in range(0,len(P),STEP):
                if x0<P[i][0]<x1 and z0<P[i][1]<z1:d.ellipse([q[i][0]-3,q[i][1]-3,q[i][0]+3,q[i][1]+3],outline=c);d.text((q[i][0]+5,q[i][1]-5),str(i*5),fill=(200,0,120))
    im.save(out)
if __name__=='__main__':
    o,*v=sys.argv[1:];v=list(map(float,v));D='/tmp/w/net/vj/'
    import os
    L=[(np.load(D+'ohmline.npy'),(0,90,255),0),(np.load(D+'fedline.npy'),(255,0,0),1)] if not os.path.exists(D+'line.npz') else [(np.load(D+'line.npz')['S'],(255,0,0),1)]
    draw(o,*v,L)

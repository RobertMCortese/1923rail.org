"""The railroads of 1923 in Sacramento: the Southern Pacific's main line along the levee, its R Street line, the Western Pacific between Nineteenth and Twentieth Streets, and the Central California Traction on X and Eighth Streets."""
import pickle,os,numpy as np
C='/tmp/w/net/sac/rails.pkl'
def make():
    import sys;sys.path.insert(0,'/work/net/ml');from cct_rails2 import route,step;from sac_lib import uv
    r=pickle.load(open('/tmp/w/net/cct/rails.pkl','rb'));f=lambda x,y:(40300+5*x,166300-5*y);L=np.load('/tmp/w/net/cct/line.npz');k=(L['s']>79000);T=L['S'][k][::1];u,v=uv(T);T=T[(v<560)|(u>2)]
    d=np.hypot(*np.diff(T,axis=0).T);j=np.flatnonzero(d>30);T=T[:j[0]+1] if len(j) else T
    A=route([f(700,285),f(1000,370),f(1100,385)]);m=step(np.vstack([[f(*p) for p in((205,322),(270,318),(330,300),(385,262),(450,236),(530,218),(620,254))],A[::20],[f(*p) for p in((1140,366),(1178,340),(1215,335),(1262,356),(1360,405),(1460,455))]]),8)
    R=dict(spm=m,wp=r['wp'],r=r['r'],cct=step(T));pickle.dump(R,open(C,'wb'));return R
_r=pickle.load(open(C,'rb')) if os.path.exists(C) else make()
R=[(k,dict(second=1) if k=='spm' else {},np.asarray(v,float)) for k,v in _r.items()]
if __name__=='__main__':
    from PIL import Image,ImageDraw;import lpmap;x0,x1,z0,z1=40300,47600,158800,166300;im=Image.fromarray(lpmap.warp(x0,x1,z0,z1,5.));d=ImageDraw.Draw(im)
    for k,_,p in R:print(k,len(p),p[0].round(),p[-1].round());d.line([((x-x0)/5,(z1-z)/5) for x,z in p],fill=dict(spm='red',wp='blue',r='green',cct='purple')[k],width=2)
    im.save('/tmp/w/sac/rl.png')

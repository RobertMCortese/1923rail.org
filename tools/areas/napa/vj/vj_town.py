"""Puts Crockett's and Valona's streets of the 1950 sheet in place of the few read off the sheet of 1901; three in four of the houses along them are kept (a guess for 1923). Run after lp_roads.py."""
import pickle,numpy as np
from scipy.spatial import cKDTree
D='/tmp/w/net/vj/';R,H=pickle.load(open(D+'roads.pkl','rb'));_,h=pickle.load(open(D+'crock.pkl','rb'));v=lambda *p:np.array([(-21400+1.6*x,105640-1.6*y) for x,y in p],float)
ST=[v((300,515),(725,515),(790,513),(850,495),(920,486),(1290,487),(1330,490)),v((385,410),(385,705)),v((428,410),(428,705)),v((473,410),(473,705)),v((523,365),(523,705)),v((571,365),(571,612)),v((385,465),(523,465)),v((385,410),(610,410),(620,350)),
 v((325,562),(571,562)),v((335,640),(385,612),(571,612)),v((385,658),(523,658)),v((385,705),(523,705)),v((523,365),(615,365)),v((330,350),(440,352),(500,350),(620,305),(700,280),(725,268)),v((725,268),(725,515)),v((725,268),(1155,268)),v((725,305),(1200,305),(1290,330),(1360,360)),
 v((828,352),(1205,352),(1240,375),(1325,385),(1330,420),(1290,450),(1200,455)),v((828,403),(990,402),(1000,420),(1060,445),(1140,440),(1180,425),(1290,420)),v((828,268),(828,403)),v((895,268),(895,403)),v((985,352),(985,402)),v((1075,268),(1075,305)),v((1160,268),(1160,305))]
def dens(p,st=6.):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(c[-1]/st)+1);u=np.linspace(0,c[-1],n);return np.c_[np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1])]
ST=[dens(p) for p in ST];box=lambda p:(p[:,0]>-21420)&(p[:,0]<-18900)&(p[:,1]>104450)&(p[:,1]<105560)
R=[r for r in R if box(np.asarray(r[2])).mean()<.5]+[('street',8.5,p) for p in ST];T=cKDTree(np.vstack(ST));h=np.array([q[:5] for q in h]);d=T.query(h[:,:2])[0];h=h[(d>7.5)&(d<42)];_,i=np.unique(np.round(h[:,:2]/13),axis=0,return_index=True);h=h[i];h=h[np.random.default_rng(3).random(len(h))<.75];H=H[~box(H)];H=np.vstack([H,h]);print(len(R),len(h),len(H));pickle.dump((R,H),open(D+'roads.pkl','wb'))

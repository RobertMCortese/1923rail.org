"""Roads and houses along the Napa Valley Route for 1923. The federal road file gives the course (streets have not moved); a street is kept where the survey sheet of 1916, 1927 or 1942 draws one there. Houses are the black squares of the same sheets.
The three sheets of 1942 show some houses newer than 1923: one in five is left out there, by chance. -> roads.pkl"""
import sys;sys.argv=['x']
import numpy as np,pickle
import npmap,np_line as NL
from scipy import ndimage as N
from scipy.spatial import cKDTree
from concurrent.futures import ProcessPoolExecutor
LW='/tmp/w/net/np/';S=2.0;L_=np.load(LW+'line.npz');LS,Ls=L_['S'],L_['s'];TR=cKDTree(LS);Tl=2400;M=60
warp0=npmap.use('old');import json,os
SHF=json.load(open(LW+'shift.json')) if os.path.exists(LW+'shift.json') else {}
def warp(x0,x1,z0,z1,S,dpi):
    # each sheet moved by the few metres that lay its streets best on the federal ones
    k=str(int((z0+z1)/2//4800))+'_'+str(int((x0+x1)/2//4800));a,b=SHF.get(k,(0,0));return warp0(x0+a,x1+a,z0+b,z1+b,S,dpi)
disk=lambda r:(lambda k:(np.add.outer(np.arange(-k,k+1)**2,np.arange(-k,k+1)**2)<=r*r))(int(np.ceil(r)))
RD=[]
for nm,ih,_,sr,cl,p in NL.R:
    if ih or nm.startswith('I-') or 'Ramp' in nm or cl in('S1630','S1100','S1820','S1710'):continue
    if TR.query(p)[0].min()>1300:continue
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    if c[-1]<12:continue
    u=np.linspace(0,c[-1],max(3,int(c[-1]/6)+1));k=np.r_[True,np.diff(c)>0];RD.append((nm,np.c_[np.interp(u,c[k],p[k,0]),np.interp(u,c[k],p[k,1])]))
def join(Q):
    # block by block pieces become whole streets: ends that meet and run on in one line
    Q=[list(q) for q in Q]
    while 1:
        E=[(i,e,(q[2] if e else q[2][::-1])) for i,q in enumerate(Q) for e in(0,1)];xy=np.array([p[-1] for _,_,p in E]);dr=np.array([p[-1]-p[max(0,len(p)-5)] for _,_,p in E]);dr/=np.linalg.norm(dr,axis=1)[:,None]+1e-9;C=[]
        for a,b in cKDTree(xy).query_pairs(26):
            if E[a][0]!=E[b][0]:
                c=-(dr[a]@dr[b])
                if c>.86:C.append((-c,a,b))
        C.sort();used=set();lk=[]
        for _,a,b in C:
            i,j=E[a][0],E[b][0]
            if i in used or j in used:continue
            used|={i,j};lk.append((a,b))
        if not lk:return Q
        new=[q for i,q in enumerate(Q) if i not in used]
        for a,b in lk:
            i,j=E[a][0],E[b][0];p=np.vstack([E[a][2],E[b][2][::-1]]);new.append([Q[i][0] if len(Q[i][2])>len(Q[j][2]) else Q[j][0],max(Q[i][1],Q[j][1]),NL.dens(p,6.)])
        Q=new
def job(k):
    x0,z1=k[0]*Tl-M,k[1]*Tl+Tl+M;A=warp(x0,x0+Tl+2*M,z1-Tl-2*M,z1,S,600).astype(np.int16);m=A.max(-1);sat=A[...,0]-A[...,2];blank=(abs(A-235).max(-1)<2).mean()
    D=(m<140)&(sat<75)&(A[...,2]-A[...,0]<28);red=(A[...,0]>150)&(A[...,1]<90)&(A[...,2]<110)
    O=N.binary_opening(D,disk(4.6/S));O=N.binary_dilation(O,disk(2))&D;lab,n=N.label(O);H=[];h,w=D.shape
    for i,sl in enumerate(N.find_objects(lab),1):
        q=lab[sl]==i;ys,xs=np.nonzero(q);a=len(ys)*S*S
        if a<70 or a>9000:continue
        c=np.cov(np.stack([xs,ys]).astype(float))*S*S+np.eye(2);e,v=np.linalg.eigh(c);Ln,W=np.sqrt(12*e[1]),np.sqrt(12*max(e[0],1));u=v[:,1];cx,cz=x0+(sl[1].start+xs.mean()+.5)*S,z1-(sl[0].start+ys.mean()+.5)*S
        if W>46 or Ln>420 or a<.55*Ln*W:continue
        kk=max(1,round(Ln/19))
        for j in range(kk):t=((j+.5)/kk-.5)*Ln;H.append([cx+u[0]*t,cz-u[1]*t,Ln/kk,W,kk])
    H=[q for q in H if k[0]*Tl<=q[0]<k[0]*Tl+Tl and k[1]*Tl<=q[1]<k[1]*Tl+Tl]
    line=D&~N.binary_opening(D,disk(6/S))|red;dt=N.distance_transform_edt(~line)*S;out=[]
    for i,(nm,p) in enumerate(RD):
        c=((p[:,0]-x0)/S).astype(int);r=((z1-p[:,1])/S).astype(int);g=(c>=M/S)&(r>=M/S)&(c<w-M/S)&(r<h-M/S)
        if g.any():out.append((i,np.flatnonzero(g),dt[r[g],c[g]]))
    return H,out,blank
def shifts():
    # best shift for every 4.8 km square that has streets
    out={};P=np.vstack([p for _,p in RD])
    for k in sorted({(int(z//4800),int(x//4800)) for x,z in P[::10]}):
        x0,z0=k[1]*4800,k[0]*4800;q=P[(P[:,0]>x0+100)&(P[:,0]<x0+4700)&(P[:,1]>z0+100)&(P[:,1]<z0+4700)]
        if len(q)<900:continue
        A=warp0(x0,x0+4800,z0,z0+4800,4.,600).astype(np.int16);m=A.max(-1);D=(m<150)&(A[...,0]-A[...,2]<75)&(A[...,2]-A[...,0]<28);dt=np.minimum(N.distance_transform_edt(~D)*4,16)
        # the ground between the two lines of a street is light: reward lines at street half width, on both sides alike
        g=N.gaussian_filter(D.astype(float),1.2);best=(-1,0,0);base=None
        for a in range(-60,61,6):
            for b in range(-60,61,6):
                c=((q[:,0]+a-x0)/4).astype(int).clip(0,1199);r=((z0+4800-q[:,1]-b)/4).astype(int).clip(0,1199);v=-dt[r,c].mean()
                if a==0 and b==0:base=v
                if v>best[0] or best[0]==-1:best=(v,a,b)
        out[f'{k[0]}_{k[1]}']=best[1:];print(k,len(q),'gain',round(best[0]-base,2),best[1:])
    json.dump(out,open(LW+'shift.json','w'))
if __name__=='__main__' and os.environ.get('SHIFTS'):shifts();sys.exit()
if __name__=='__main__':
    K=set()
    for p in LS[::20]:
        for a in(-1200,0,1200):
            for b in(-1200,0,1200):K.add((int((p[0]+a)//Tl),int((p[1]+b)//Tl)))
    H=[];sc=[np.full(len(p),99.) for _,p in RD]
    with ProcessPoolExecutor(4) as ex:
        for h,o,_ in ex.map(job,sorted(K)):
            H+=h
            for i,g,d in o:sc[i][g]=d
    H=np.array(H);rs=np.random.default_rng(23);H=H[(H[:,1]<119300)|(rs.random(len(H))<.8)];H=H[TR.query(H[:,:2])[0]<1250]
    V,V2,way,N1,N2,N3,N5=NL.main();TG=np.gradient(LS,axis=0);TG/=np.linalg.norm(TG,axis=1)[:,None];R=[];drop=0
    dn=cKDTree(H[:,:2])
    for (nm,p),d in zip(RD,sc):
        ok=N.binary_closing(N.uniform_filter1d((d<15).astype(float),9,mode='nearest')>.72,iterations=4)&(d<98)
        q,i=TR.query(p);v=np.gradient(p,axis=0);v/=np.linalg.norm(v,axis=1)[:,None]+1e-9;par=(q<48)&(abs((v*TG[i]).sum(1))>.9);ok&=~par
        if len(p)<48 and (~par).mean()>.5:ok=np.full(len(p),(d<15).mean()>.58 and (d<98).all())&~par
        for a,b in zip(*(lambda e:(e[::2],e[1::2]))(np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0])))):
            if (b-a)*6<25 and b-a<len(p):continue
            t=dn.query_ball_point(p[(a+b)//2],160);town=len(t)>=11;R.append(('street',8.5,p[a:b]) if town else('road',5.6 if d[a:b].mean()<6 else 4.4,p[a:b]))
    R=[tuple(q) for q in join(R) if len(q[2])>=6]
    # the county road itself beside the track
    W=NL.off(way,11);R.append(('road',5.61,NL.dens(W[(W[:,1]>113700)],6.)));R.append(('road',5.61,NL.dens(N1[N1[:,1]<131500],6.)));a=np.hypot(*(N5-(-32560,143020)).T).argmin();R.append(('road',5.61,NL.dens(N5[2:a],6.)))
    a=np.hypot(*(N5-(-33900,144420)).T).argmin();b=np.hypot(*(N5-(-41900,154750)).T).argmin();R.append(('road',5.61,NL.dens(N5[a:b],6.)));a=np.hypot(*(N5-(-43400,156080)).T).argmin();R.append(('road',5.61,NL.dens(N5[a:],6.)))
    # houses that stand in a road or on the track move off
    P=cKDTree(np.vstack([r[2] for r in R]));d=P.query(H[:,:2])[0];H=H[(d>7.5)&(TR.query(H[:,:2])[0]>14)];_,i=np.unique(np.round(H[:,:2]/11),axis=0,return_index=True);H=H[i]
    pickle.dump((R,H),open(LW+'roads.pkl','wb'));ln=lambda p:np.hypot(*np.diff(p,axis=0).T).sum();print('tiles',len(K),'streets km',sum(ln(r[2]) for r in R if r[0]=='street')/1000,'roads km',sum(ln(r[2]) for r in R if r[0]=='road')/1000,'houses',len(H))

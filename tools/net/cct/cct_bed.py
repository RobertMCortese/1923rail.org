"""Third step: cuts the routes into each landscape: python3 cct_bed.py CA CB ... reads ride/raw, writes line, town and height in ride/."""
import sys,json,pickle,os;sys.path[:0]=['/work/net','/work/net/ml']
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf,median_filter,map_coordinates,binary_dilation
from cct_rails2 import step
R=pickle.load(open('/tmp/w/net/cct/rails.pkl','rb'));Q=pickle.load(open('/tmp/w/net/st/rails.pkl','rb'))
def cat(a,b):   # a ends near where b begins
    e=np.hypot(*(b-a[-1]).T);i=e.argmin();print('  joint',e[i].round(1));i=min(len(b)-1,i+(12 if e[i]<60 else 30));return step(np.vstack([a[:-12],b[i:]]),8)
sp0=np.asarray(Q['sp'],float);wp0=np.asarray(Q['wp'],float)
if wp0[0,1]>wp0[-1,1]:wp0=wp0[::-1]
if sp0[0,1]>sp0[-1,1]:sp0=sp0[::-1]
T_={'sp':cat(sp0,R['sp']),'wp':cat(wp0,R['wp']),'ione':R['ione'],'oak':step(np.asarray(Q['oak'],float),4),'ste':step(np.asarray(Q['ste'],float),4),'sf':step(np.asarray(Q['sf'],float)),
 'khb':step(np.array([(62800,115200),(62803,115330),(62835,115430),(62900,115490),(63000,115515),(63300,115527),(64200,115512),(65000,115520),(65900,115560),(66900,115598),(67700,115610),(69000,115640),(69500,115660),(69900,115850),(70300,116110),(70700,116360)],float),8)}
rs=R.get('r')
if rs is not None:T_['r']=rs
if __name__=='__main__':
    for K in sys.argv[1:]:
        P='/work/net/ride/';l=json.load(open(P+f'raw/line{K}.json'));tw=json.load(open(P+f'raw/town{K}.json'));im=np.array(Image.open(P+f'raw/height{K}.png'));H=(im[...,0].astype(int)*256+im[...,1])/50.-20;nz,nx=H.shape;o=np.array([l['dx'],l['dz']])
        own=np.c_[l['x'],l['z']];oy=np.array(l['y']);to=cKDTree(own);out=[];A=[];AY=[]
        for name,S in T_.items():
            q=S-o;ins=(q[:,0]>40)&(q[:,1]>40)&(q[:,0]<nx*6-40)&(q[:,1]<nz*6-40);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
            for a,b in zip(r[::2],r[1::2]):
                if b-a<30:continue
                p=q[a:b];h=np.median([map_coordinates(H,[(p[:,1]+v)/6,(p[:,0]+u)/6],order=1) for u,v in((0,0),(9,0),(-9,0),(0,9),(0,-9),(18,0),(-18,0),(0,18),(0,-18))],0)
                y=median_filter(h,61,mode='nearest');G=.008*5;up=y.copy();lo=y.copy()
                for k in range(1,len(y)):up[k]=max(up[k],up[k-1]-G);lo[k]=min(lo[k],lo[k-1]+G)
                for k in range(len(y)-2,-1,-1):up[k]=max(up[k],up[k+1]-G);lo[k]=min(lo[k],lo[k+1]+G)
                y=gf((up+lo)/2,14,mode='nearest')+.25;c,j=to.query(p);x_=c<9;mine=x_
                fix={}   # level with every track it crosses; where two meet at one spot the electric line decides
                for tr_,ty in [(cKDTree(a),b_) for a,b_ in zip(A,AY)]+[(to,oy)]:
                    c,jq=tr_.query(p);fix.update({int(k):float(ty[jq[k]]) for k in np.flatnonzero(c<9)})
                if fix:
                    F=np.array(sorted(fix));w=np.zeros(len(y))
                    for k in F:w=np.maximum(w,np.clip(1-(abs(np.arange(len(y))-k)-6)/70,0,1))
                    J=np.interp(np.arange(len(y)),F,[fix[k] for k in F]);w=w*w*(3-2*w);y=y*(1-w)+J*w
                out.append(dict(x=[round(float(k),2) for k in p[:,0]],y=[round(float(k),2) for k in y],z=[round(float(k),2) for k in p[:,1]],step=5,depots=[],plain=1));A.append(p);AY.append(y)
                print(K,name,(b-a)*5,'crosses at',sorted({int(l['s0']+v*5)//40*40 for v in j[mine]}),'fill',np.percentile(y-h,[2,50,98]).round(1))
                X,Z=np.meshgrid(np.arange(nx)*6.,np.arange(nz)*6.);bb=(X>p[:,0].min()-50)&(X<p[:,0].max()+50)&(Z>p[:,1].min()-50)&(Z<p[:,1].max()+50);pt=np.c_[X[bb],Z[bb]];dd,jj=cKDTree(p).query(pt,distance_upper_bound=34);g=np.isfinite(dd);jj[~g]=0;od=to.query(pt,distance_upper_bound=60)[0]
                f=np.clip((dd-6)/24,0,1);f=1-f*f*(3-2*f);f=np.where(g,f,0)*np.clip((np.minimum(od,60)-7)/9,0,1);H[bb]=H[bb]*(1-f)+(y[jj]-.7)*f
        v=np.clip(np.round((H+20)*50),0,65535).astype(np.uint16)
        for s_ in l['streams']:
            W=np.array(s_['p']);keep=np.zeros(H.shape,bool);keep[np.clip((W[:,2]/6).astype(int),0,nz-1),np.clip((W[:,0]/6).astype(int),0,nx-1)]=1
            keep=binary_dilation(keep,iterations=max(1,int(s_['w']*7.6/6)+1));v=np.where(keep,im[...,0].astype(int)*256+im[...,1],v).astype(np.uint16)
        if A:
            tr=cKDTree(np.vstack(A));n0=len(tw['houses']);tw['houses']=[h for h in tw['houses'] if tr.query(h[:2])[0]>19]
            # a road that lies on the rails goes; one that crosses stays
            RO=[];cut=0
            At=np.vstack([np.gradient(a,axis=0)/np.linalg.norm(np.gradient(a,axis=0),axis=1)[:,None] for a in A])
            for r_ in tw['roads']:
                p=np.array(r_['p'],float)
                if len(p)<3:RO.append(r_);continue
                t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;d,i=tr.query(p);bad=(d<3.5+r_['w']/2)&(abs((At[i]*t).sum(1))>.94);z=np.flatnonzero(np.diff(np.r_[0,(~bad).astype(int),0]))
                if not bad.any():RO.append(r_);continue
                cut+=int(bad.sum())
                for u,w in zip(z[::2],z[1::2]):
                    if w-u>=4:RO.append({**r_,'p':r_['p'][u:w]})
            print('   houses off',n0-len(tw['houses']),'road points off',cut);tw['roads']=RO
        l['steam']=out
        json.dump(l,open(P+f'line{K}.json','w'),separators=(',',':'));json.dump(tw,open(P+f'town{K}.json','w'),separators=(',',':'));Image.fromarray(np.dstack([(v>>8).astype(np.uint8),(v&255).astype(np.uint8),im[...,2]])).save(P+f'height{K}.png',compress_level=9)

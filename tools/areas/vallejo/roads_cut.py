"""Cuts today's named roads out of the USGS National Transportation Dataset (public domain): roads_cut.py I LON0 LAT0 LON1 LAT1 OUT.pkl -> [(name, class code, Nx2 float32 lon/lat)]"""
import numpy as np,struct,pickle,sys
D='/tmp/w/net/mty/ntd/Shape/Trans_RoadSegment_'
def cut(i,b):
    x=np.fromfile(D+f'{i}.shx','>i4')[25:].reshape(-1,2);s=np.memmap(D+f'{i}.shp',np.uint8,'r');o=x[:,0].astype(np.int64)*2
    h=np.stack([s[o+8+4+k] for k in range(32)],1).copy().view('<f8');k=np.flatnonzero((h[:,0]<b[2])&(h[:,2]>b[0])&(h[:,1]<b[3])&(h[:,3]>b[1]))
    f=open(D+f'{i}.dbf','rb').read(12000);hl,rl=struct.unpack('<HH',f[8:12]);F={};p=1
    for j in range((hl-33)//32):
        r=f[32+32*j:64+32*j];F[r[:11].split(b'\0')[0].decode()]=(p,r[16]);p+=r[16]
    d=np.memmap(D+f'{i}.dbf',np.uint8,'r',offset=hl);g=lambda n,c:bytes(d[n*rl+F[c][0]:n*rl+F[c][0]+F[c][1]]).decode('latin1').strip()
    nc=[c for c in F if 'full_st' in c.lower() or c.lower()=='name'][0];tc=[c for c in F if 'tnmfrc' in c.lower() or 'mtfcc' in c.lower()][0];R=[]
    for n in k:
        q=int(o[n])+8;np_=int(s[q+40:q+44].copy().view('<i4')[0]);pa=int(s[q+36:q+40].copy().view('<i4')[0]);a=q+44+4*pa;R.append((g(n,nc),g(n,tc),s[a:a+16*np_].copy().view('<f8').reshape(-1,2).astype(np.float32 if 0 else np.float64)))
    return R,list(F),nc,tc
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    b=[float(a) for a in sys.argv[1:5]]
    with ProcessPoolExecutor(5) as e:R=list(e.map(cut,range(5),[b]*5))
    print(R[0][1:]);A=[q for r in R for q in r[0]];pickle.dump(A,open(sys.argv[5],'wb'));print(len(A))

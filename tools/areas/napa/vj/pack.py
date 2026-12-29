"""The page as it is published: python3 pack.py RIDE OUT [babylon.js]. Each landscape's five files become one pack/<key>.json, its two texts squeezed; with a third argument the engine is loaded from beside the page."""
import sys,os,json,re,base64,shutil,filecmp,gzip
R,O=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/';os.makedirs(O,exist_ok=True)
names=[f for d,_,F in os.walk(R) for f in [os.path.relpath(os.path.join(d,x),R) for x in F] if not f.startswith('tools')]
lines=[f for f in names if re.fullmatch(r'line\w*\.json',f)];only=os.environ.get('ONLY');lines=[l for l in lines if not only or l in only.split(',')];gone=set();size={};made=set()
def put(n,b):
    made.add(n);p=O+n;os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p) or open(p,'rb').read()!=b:open(p,'wb').write(b)
B=lambda f:base64.b64encode(open(R+f,'rb').read()).decode()
def Q(f):
    # heights as the difference from the slope of the three neighbours before them, low bytes first, squeezed: a third smaller than PNG and exact
    import numpy as np,zlib,io
    from PIL import Image
    a=np.array(Image.open(R+f).convert('RGB')).astype(np.int32);h,w=a.shape[:2];v=a[...,0]*256+a[...,1];p=np.zeros((h+1,w+1),np.int32);p[1:,1:]=v
    r=v-(p[1:,:-1]+p[:-1,1:]-p[:-1,:-1]);z=((r<<1)^(r>>31))&0x3ffff;b=[(z&255),(z>>8)&255,(z>>16)];b=b''.join(x.astype(np.uint8).tobytes() for x in b)
    if a[...,2].any():b+=a[...,2].astype(np.uint8).tobytes()
    def c(st):o=zlib.compressobj(9,8,31,9,st);return o.compress(b)+o.flush()
    return {'w':w,'h':h,'g':base64.b64encode(min(c(zlib.Z_FILTERED),c(zlib.Z_DEFAULT_STRATEGY),key=len)).decode()}
def half(k,J):
    # the ground as a grid of twice the cell, plus the difference to the full one wherever that matters: all of it within 150 m of the rails, creeks and other tracks,
    # elsewhere only squares of 8 x 8 cells where a height would be more than 30 cm off (80 cm beyond 500 m, 10 cm on land near sea level)
    import numpy as np,zlib
    from PIL import Image
    from scipy.ndimage import distance_transform_edt as edt
    a=np.array(Image.open(R+f'height{k}.png').convert('RGB')).astype(np.int32);h,w=a.shape[:2];v=a[...,0]*256+a[...,1];C=J['cell'];m=1/J['scale']
    def dist(P):
        A=np.ones((h,w),bool)
        for x,z in P:A[np.clip(np.round(np.asarray(z,float)/C).astype(int),0,h-1),np.clip(np.round(np.asarray(x,float)/C).astype(int),0,w-1)]=0
        return edt(A)*C if not A.all() else np.full((h,w),1e6)
    n=dist([(J['x'],J['z'])]);o=[(q['x'],q['z']) for q in J.get('steam') or []];st=[([p[0] for p in q['p']],[p[2] for p in q['p']]) for q in J.get('streams') or [] if len(q['p'][0])>2]
    if J.get('creek'):st.append(([p[0] for p in J['creek']],[p[2] for p in J['creek']]))
    near=np.minimum(dist(o),dist(st));near=(n<150)|(near<24)|(a[...,2]>0)
    s=v[::2,::2];H,W=s.shape;U=np.zeros((2*H,2*W),np.int32);e=np.pad(s,((0,1),(0,1)),'edge');U[::2,::2]=s;U[1::2,::2]=(e[:-1,:-1]+e[1:,:-1])>>1;U[::2,1::2]=(e[:-1,:-1]+e[:-1,1:])>>1;U[1::2,1::2]=(e[:-1,:-1]+e[1:,:-1]+e[:-1,1:]+e[1:,1:])>>2;r=v-U[:h,:w]
    y=v*m+J['base'];t=np.where(np.abs(y-(J.get('sea') or 0))<1.5,.1,np.where(n<500,.3,.8));bad=near|(np.abs(r)*m>t);B=8;bh,bw=-(-h//B),-(-w//B);q=np.zeros((bh*B,bw*B),bool);q[:h,:w]=bad;K=np.kron(q.reshape(bh,B,bw,B).any((1,3)),np.ones((B,B),bool))[:h,:w];r=np.where(K,r,0)
    p=np.zeros((H+1,W+1),np.int32);p[1:,1:]=s;g=s-(p[1:,:-1]+p[:-1,1:]-p[:-1,:-1]);Z=lambda r:((r<<1)^(r>>31))&0x3ffff;P=lambda z:b''.join(x.astype(np.uint8).tobytes() for x in(z&255,(z>>8)&255,z>>16));b=P(Z(g))+P(Z(r))
    if a[...,2].any():b+=a[...,2].astype(np.uint8).tobytes()
    def c(st):o=zlib.compressobj(9,8,31,9,st);return o.compress(b)+o.flush()
    x=min(c(zlib.Z_FILTERED),c(zlib.Z_DEFAULT_STRATEGY),key=len);f=Q(f'height{k}.png');d={'w':w,'h':h,'half':1,'g':base64.b64encode(x).decode()};return d if len(d['g'])<len(f['g']) else f
def one(l):
    k=l[4:-5];mine=[l];o={'line':json.load(open(R+l))};t=f'town{k}.json'
    if k and t in names:o['town']=json.load(open(R+t));mine.append(t)
    for n in('height','plants','far'):o[n]=B(f'{n}{k}.png') if n=='plants' else half(k,o['line']) if n=='height' else Q(f'{n}{k}.png');mine.append(f'{n}{k}.png')
    z=gzip.compress(json.dumps({q:o.pop(q) for q in('line','town') if q in o},separators=(',',':'),ensure_ascii=False).encode(),9,mtime=0);o={'z':base64.b64encode(z).decode(),**o};b=json.dumps(o,separators=(',',':')).encode();n='pack/'+(k or '1')+'.json';put(n,b);return l,n,len(b),mine
from multiprocessing import Pool
with Pool(max(1,os.cpu_count()-1)) as P:
    for l,n,z,m in P.imap_unordered(one,lines):size[l]=z;made.add(n);gone.update(m)
size=dict(sorted(size.items()))
for f in names:
    if f in gone:continue
    b=open(R+f,'rb').read()
    if f=='index.html':
        s=b.decode();i=s.index('<script src="sjlots.js"');s=s[:i]+'<script>window.PACKED='+json.dumps(size,separators=(',',':'))+'</script>'+s[i:]
        if len(sys.argv)>3:s=re.sub(r'https://cdn\.jsdelivr[^"]*babylon\.js','babylon.js',s)
        b=s.encode()
    put(f,b)
have={os.path.relpath(os.path.join(d,x),O) for d,_,F in os.walk(O) for x in F}
print(len(made),'files; not of this build:',sorted(have-made)[:9],len(have-made))

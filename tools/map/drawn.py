"""Draws the ground no old sheet covers, in the manner of the 1890-1920 survey sheets: 50 foot contours over shaded relief,
blue creeks and sea lines, black culture, and the period's lettering. Heights are today's USGS ones with later reservoirs taken out."""
import json,os,pickle,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import map_coordinates,gaussian_filter,label,distance_transform_edt
from grid import *
import sheets as S
HERE=os.path.dirname(os.path.abspath(__file__));Image.MAX_IMAGE_PIXELS=None
CFG=json.load(open(HERE+'/area.json'));LAB=json.load(open(HERE+'/labels.json'))
DW,DN,DR=-123.2,38.30,1/3600 # west and north edge of dem.npy, degrees a cell
A=pickle.load(open(WORK+'/geo/area.pkl','rb'))
FT=.3048;INKED=1.08
_f={}
def font(n,px):
    k=(n,int(round(px)));_f.setdefault(k,ImageFont.truetype(f'{HERE}/fonts/{n}.ttf',k[1]));return _f[k]
def dem():
    """Heights with later reservoirs swapped for a plain valley, and the open sea."""
    f=WORK+'/dem/dem1923.npy'
    if os.path.exists(f):return tuple(np.load(f,mmap_mode='r'))
    h=np.load(WORK+'/dem/dem.npy').copy();h[h<-900]=0;raw=h.copy();ny,nx=h.shape
    im=Image.new('L',(nx,ny));dr=ImageDraw.Draw(im)
    for (n,a,c,i),l in A['lake']:
        if n in CFG['lakes1923'] or a<.1:continue
        lo,la=to_ll(l[:,0].astype(float),l[:,1].astype(float));dr.polygon(list(zip((lo-DW)/DR,(DN-la)/DR)),fill=255)
    m=np.asarray(im)>0;m&=h>12
    if m.any():
        from scipy.ndimage import binary_dilation,grey_dilation
        m=binary_dilation(m,iterations=1);d=distance_transform_edt(m,sampling=(30.9,24.6));h=h-np.minimum(d*.32,45)*m
    sea=raw<=.3;lb,n=label(sea);keep=np.unique(np.concatenate([lb[:,0],lb[-1,:nx//3]]));la=DN-np.arange(ny)*DR;lo=DW+np.arange(nx)*DR;sea=np.isin(lb,keep[keep>0])&((lo[None]<-122.47)|(la[:,None]<37)&(lo[None]<-121.75))
    im=Image.new('L',(nx,ny));dr=ImageDraw.Draw(im);P={} # the bays and tidal rivers, from the national water map: ground below sea level behind the levees stays land
    for (n,a,c,i),l in A['area']:
        if c in(44500,31200,46006):P.setdefault((i,c),[]).append(l)
    for (i,c),R in P.items():
        q=[]
        for l in R:lo_,la_=to_ll(l[:,0].astype(float),l[:,1].astype(float));q.append(np.column_stack([(lo_-DW)/DR,(DN-la_)/DR]))
        if c==46006:
            v=q[0][::7].astype(int);v=raw[v[:,1].clip(0,ny-1),v[:,0].clip(0,nx-1)]
            if np.median(v)>2.5:continue
        for t in sorted(q,key=lambda t:-np.abs((t[:-1,0]*t[1:,1]-t[1:,0]*t[:-1,1]).sum())):
            s2=(t[:-1,0]*t[1:,1]-t[1:,0]*t[:-1,1]).sum() # shapefile rings: islands run the other way round
            dr.polygon([tuple(p) for p in t],fill=255 if s2>0 else 0)
    sea|=np.asarray(im)>0;sea|=(raw==0)&(lo[None]<-122.05)&(la[:,None]<37.3)|(raw==0)&(lo[None]<-122.55)
    off=distance_transform_edt(sea,sampling=(30.9,24.6)).astype('f4');h=gaussian_filter(h,.8).astype('f4')
    from scipy.interpolate import griddata
    for p in CFG.get('level',[]): # later digging: lay the ground flat again between its edges
        lo,la=to_ll(*np.array(p,float).T);im=Image.new('L',(nx,ny));ImageDraw.Draw(im).polygon(list(zip((lo-DW)/DR,(DN-la)/DR)),fill=1);m=np.asarray(im)>0;r,c=np.nonzero(m)
        from scipy.ndimage import binary_dilation
        e=binary_dilation(m,iterations=2)&~m;er,ec=np.nonzero(e);v=h[er,ec];M=lambda r,c:np.column_stack([np.ones(len(r)),r-r0,c-c0]);r0,c0=er.mean(),ec.mean();k=np.linalg.lstsq(M(er,ec),v,rcond=None)[0];o=v-M(er,ec)@k;ok=np.abs(o)<2.5;k=np.linalg.lstsq(M(er[ok],ec[ok]),v[ok],rcond=None)[0];w=np.clip(distance_transform_edt(m)[r,c]/6,0,1);g=griddata(np.column_stack([er,ec]),v,np.column_stack([r,c]),method='nearest');h[r,c]=(M(r,c)@k)*w+g*(1-w)
    np.save(f,np.stack([h,gaussian_filter(sea.astype('f4'),1.3),gaussian_filter(off,1.2)]));return tuple(np.load(f,mmap_mode='r'))
_H=None
class Sheet:
    """One rectangle of drawn map. S is metres a pixel; lines and letters are drawn at twice that and shrunk."""
    def __init__(s,x0,z1,w,h,m=8):
        s.x0,s.z1,s.m=x0,z1,m;s.w,s.h=int(w/m),int(h/m);s.q=m/2;s.size=(s.w*2,s.h*2);s.lay={k:Image.new('L',s.size,0) for k in('black','brown','blue','clear','bound')};s.d={k:ImageDraw.Draw(v) for k,v in s.lay.items()}
    def px(s,p):p=np.asarray(p,float);return np.column_stack([(p[:,0]-s.x0)/s.q,(s.z1-p[:,1])/s.q])
    def hit(s,l,pad=400):return l[:,0].max()>s.x0-pad and l[:,0].min()<s.x0+s.w*s.m+pad and l[:,1].max()>s.z1-s.h*s.m-pad and l[:,1].min()<s.z1+pad
    def line(s,k,l,wm,v=255,dash=None):
        if not s.hit(l):return
        p=s.px(l);w=max(1,int(round(wm/s.q)))
        if not dash:s.d[k].line([tuple(a) for a in p],fill=v,width=w,joint='curve' if w>2 else None);return
        g=np.hypot(*np.diff(p,axis=0).T);c=np.concatenate([[0],np.cumsum(g)]);t=0;i=0
        while t<c[-1]:
            n=dash[i%len(dash)]/s.q
            if i%2==0:
                u=np.unique(np.concatenate([[t],c[(c>t)&(c<t+n)],[min(t+n,c[-1])]]));q=np.column_stack([np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1])])
                if len(q)>1:s.d[k].line([tuple(a) for a in q],fill=v,width=w)
            t+=n;i+=1
    def glyph(s,k,ch,f,x,y,a,v=255):
        if not(-200<x<s.size[0]+200 and -200<y<s.size[1]+200):return
        z=int(f.size*2.4);g=Image.new('L',(z,z),0);ImageDraw.Draw(g).text((z/2,z/2+f.size*.35),ch,font=f,fill=v,anchor='ms');g=g.rotate(a,Image.BICUBIC);at=(int(x-z/2),int(y-z/2));from PIL import ImageFilter;c=g.point(lambda q:min(255,q*3))
        c=c.filter(ImageFilter.MaxFilter(3));s.lay['clear'].paste(255,at,c);s.lay['black'].paste(0,at,c);s.lay[k].paste(v,at,g)
    def along(s,k,text,path,fn,hm,spread=None,start=None):
        """Letters set along a path of grid points. spread: fill the path end to end; otherwise natural spacing, a little open."""
        p=s.px(path);f=font(fn,hm/s.q);g=np.hypot(*np.diff(p,axis=0).T);c=np.concatenate([[0],np.cumsum(g)]);W=[f.getlength(ch) for ch in text];tot=sum(W);n=len(text)
        sp=(c[-1]-tot)/max(1,n-1) if spread else f.size*.09
        L=tot+sp*(n-1)
        if L>c[-1]: # a word longer than its path runs on straight at both ends
            e=(L-c[-1])/2+2;u=lambda a,b:(a-b)/(np.hypot(*(a-b))+1e-9)*e;p=np.vstack([p[0]+u(p[0],p[min(4,len(p)-1)]),p,p[-1]+u(p[-1],p[max(-5,-len(p))])]);c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
        t=0 if spread else (c[-1]-L)/2 if start is None else start/s.q
        for ch,w in zip(text,W):
            u=t+w/2;x,y=np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1]);e=max(w*.7,f.size*.8);dx=np.interp(u+e,c,p[:,0])-np.interp(u-e,c,p[:,0]);dy=np.interp(u+e,c,p[:,1])-np.interp(u-e,c,p[:,1])
            if ch!=' ':s.glyph(k,ch,f,x,y,-np.degrees(np.arctan2(dy,dx)))
            t+=w+sp
    def text(s,k,x,z,t,fn,hm,anchor='lm'):
        p=s.px([(x,z)])[0]
        if not(-900<p[0]<s.size[0]+900 and -200<p[1]<s.size[1]+200):return
        f=font(fn,hm/s.q);s.d['clear'].multiline_text(tuple(p),t,font=f,fill=255,anchor=anchor,stroke_width=max(1,int(8/s.q)),spacing=0);s.d['black'].multiline_text(tuple(p),t,font=f,fill=0,anchor=anchor,stroke_width=max(1,int(9/s.q)),spacing=0);s.d[k].multiline_text(tuple(p),t,font=f,fill=255,anchor=anchor,spacing=0)
    def ground(s):
        global _H
        if _H is None:_H=dem()
        h,sea,off=_H;X,Z=np.meshgrid(s.x0+(np.arange(s.w)+.5)*s.m,s.z1-(np.arange(s.h)+.5)*s.m);lo,la=to_ll(X,Z);r=(DN-la)/DR-.5;c=(lo-DW)/DR-.5
        r0,r1=max(0,int(r.min())-8),int(r.max())+9;c0,c1=max(0,int(c.min())-8),int(c.max())+9;g=lambda a,o:map_coordinates(a[r0:r1,c0:c1].astype('f4'),[r-r0,c-c0],order=o,mode='nearest',output='f4')
        a=g(h,3);wet=np.clip((g(sea,1)-.5)*7+.5,0,1);d=g(off,1);gy,gx=np.gradient(a,s.m);G=np.hypot(gx,gy)
        # contours: ink where the ground is within half a line of a 50 foot step
        f=a/FT;def_=np.zeros(a.shape,'f4');brown=def_
        for step,hw,st in((50,3.6,.70),(250,6.5,1.0)):
            e=np.abs((f/step+.5)%1-.5)*step*FT/np.maximum(G,1e-4);k=np.clip((hw-e)/s.m+.5,0,1)*np.clip((G-.006)/.01,0,1)*st;k*=f>10;brown=np.maximum(brown,k)
        b=gaussian_filter(a,2.2);gy,gx=np.gradient(b,s.m);z=1.6;n=np.sqrt(1+(z*z)*(gx*gx+gy*gy))
        lit=(.55*z*gx+.55*z*gy+.63)/n # light from the north-west
        shade=np.clip((.63-lit)/.63,0,1);relief=.36*shade**.85+.05*np.clip(G/.35,0,1)
        blue=np.zeros(a.shape,'f4')
        if wet.any():
            dist=np.maximum(d,0);kk=np.arange(1,27);at=52*kk*(1+.028*kk)
            for i,q in enumerate(at):blue=np.maximum(blue,np.clip((3.2-np.abs(dist-q))/s.m+.5,0,1)*(.62-.018*i))
            blue=np.maximum(blue,np.clip((5-np.abs(dist-6))/s.m+.5,0,1)*.9);blue=(blue+.30*np.exp(-dist/420))*wet
        return brown*(1-wet),relief*(1-wet),blue,wet
    def culture(s):
        for (n,f),l in A['flow_']:
            if n or f>=1000000:s.line('blue',l,16 if f>=1000000 else 13 if f>=250000 else 10,255)
            else:s.line('black',l,6,150 if f>=100000 else 120,(70,22,14,22))
        for (n,a,c,i),l in A['lake']:
            if n in CFG['lakes1923'] and s.hit(l):s.d['blue'].polygon([tuple(p) for p in s.px(l)],fill=130,outline=255)
        for l in A['sec_']:s.line('bound',l,5,125)
        for l in A['town_']:s.line('bound',l,9,230)
        for l in A['grant_']:s.line('bound',l,13,245,(330,50,40,50))
        for l in A['county_']:s.line('bound',l,18,255,(420,80,140,80))
        for w,k,v in((33,'black',255),(33,'clear',255),(15,'black',0)):
            for l in A['road_']:s.line(k,l,w,v)
        for l in A['street_']:s.line('black',l,9,215)
        for co,l in A['rail_']:
            s.line('clear',l,34);s.line('black',l,13)
            if not s.hit(l):continue
            p=s.px(l);g=np.hypot(*np.diff(p,axis=0).T);c=np.concatenate([[0],np.cumsum(g)])
            for t in np.arange(60/s.q,c[-1],130/s.q):
                i=min(np.searchsorted(c,t),len(p)-1);j=max(i-1,0);u=(t-c[j])/max(c[i]-c[j],1e-6);q=p[j]+(p[i]-p[j])*u;v=(p[i]-p[j])/max(c[i]-c[j],1e-6)*26/s.q;s.d['black'].line([(q[0]-v[1],q[1]+v[0]),(q[0]+v[1],q[1]-v[0])],fill=255,width=max(1,int(8/s.q)))
    def letters(s,L):
        for q in L:
            k=q['k']
            if k=='path':s.along(q['ink'],q['t'],np.array(q['p']),q['f'],q['h'],q.get('spread'))
            else:s.text(q['ink'],*q['p'][0],q['t'],q['f'],q['h'],q.get('a','lm'))
    def done(s):
        L={k:np.asarray(v.resize((s.w,s.h),Image.BOX),'f4')/255 for k,v in s.lay.items()};br,re,bl,wet=s.ground();cl=1-.92*L['clear'];rg=np.random.default_rng(int(abs(s.x0*7+s.z1)));w=np.zeros((s.h,s.w,3),'f4')
        w[...,0]=np.maximum(np.maximum(L['black'],L['bound']*(1-wet)*(1-L['clear']))*1.65,0);w[...,1]=re*(1-.5*L['clear'])+br*cl*INKED+L['brown']*1.25;w[...,2]=np.maximum(bl,L['blue']*1.15*(1-.7*L['clear'])*(1-wet));w=gaussian_filter(w,(.45,.45,0));w*=1+gaussian_filter(rg.standard_normal(w.shape[:2]).astype('f4'),1.1)[...,None]*.35;return S.ink(np.maximum(w,0))+gaussian_filter(rg.standard_normal(w.shape[:2]).astype('f4'),.7)[...,None]*2.2
def covered(X,Z):
    m=np.zeros(np.shape(X),bool)
    for k in S.SH:m|=S.shown(k,X,Z)
    return m
def ready():
    """Sort the raw lines into what the draughtsman needs, once."""
    if 'flow_' in A:return
    import re;new=re.compile('Canal|Aqueduct|Conduit|Tunnel|Pipeline|Ditch|Cut$|Main$')
    drop=set(i for (n,a,c,i),l in A['lake'] if n not in CFG['lakes1923'])
    A['flow_']=[((n,v),l) for (n,v,f,w),l in A['flow'] if (f!=55800 or n or w in drop) and (n or v>=24000) and not new.search(n)]
    A['sec_']=[l for a,l in A['section']];A['town_']=[l for a,l in A['town']];A['grant_']=[l for a,l in A['grant']]
    A['county_']=[l for a,l in A['county']];R=set(CFG['roads'])-set(CFG['notroads']);A['road_']=[l for (n,c,f,z),l in A['road'] if n in R]
    for q in CFG.get('oldhighways',[]):
        for (n,c,f,z),l in A['road']:
            if n==q['name'] and l[:,0].min()>q['x'][0] and l[:,0].max()<q['x'][1]:A['road_'].append(l)
    # today's names break off where a road was renamed: close the gaps
    from scipy.spatial import cKDTree
    E=np.array([p for l in A['road_'] for p in(l[0],l[-1])]);V=np.concatenate(A['road_']);o=np.concatenate([[i]*len(l) for i,l in enumerate(A['road_'])]);tv=cKDTree(V);te=cKDTree(E)
    for i,p in enumerate(E):
        if len(tv.query_ball_point(p,25))>1 and len({o[j] for j in tv.query_ball_point(p,25)})>1:continue
        mate=set(o[tv.query_ball_point(p,60)]);c=[j for j in tv.query_ball_point(p,650) if o[j] not in mate and np.hypot(*(V[j]-p))>60]
        if c:j=min(c,key=lambda j:np.hypot(*(V[j]-p)));A['road_'].append(np.array([p,V[j]]))
    from matplotlib.path import Path
    T=[(np.array(to_grid(lo,la)),r) for n,lo,la,r in CFG['towns']];C=[Path(np.column_stack(to_grid(*np.array(p).T))) for n,e,p in CFG['cities']];o=[]
    for (n,c,f,z),l in A['road']:
        if c!='S1400' or n in R:continue
        m=l.mean(0)
        if any(np.hypot(*(m-t))<r for t,r in T) or any(p.contains_point(m) for p in C):o.append(l)
    A['street_']=o;G=json.load(open(CFG.get('rail','/work/project/bayarea/lines.geojson')))['features'];G+=json.load(open(HERE+'/rail_more.geojson'))['features'];o=[]
    for f in G:
        if f['properties']['kind']=='ferry':continue
        g=f['geometry'];c=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
        for l in c:l=np.array(l,float);x,z=to_grid(l[:,0],l[:,1]);o.append((f['properties']['company'],np.column_stack([x,z])))
    A['rail_']=o

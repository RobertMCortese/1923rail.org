import sys;from eb_route import *;from eb_routes import R as RT;import pickle
from PIL import Image,ImageDraw
D={}
for k in (sys.argv[1:] or RT):
    try:
        P,W=route(RT[k]);D[k]=(P,W);g=np.gradient(P,axis=0);h=np.unwrap(np.arctan2(g[:,1],g[:,0]));print(k,(len(P)-1)*5,'legs',[int(np.hypot(*(a-b))) for a,b in zip(W,W[1:])],'turn max %.2f'%abs(np.diff(h)).max())
    except (SystemExit,Exception) as e:print(k,'FAIL',type(e).__name__,str(e)[:150])
pickle.dump(D,open('/tmp/w/net/eb/try.pkl','wb'))
im=Image.new('RGB',(1500,1900),'white');g=ImageDraw.Draw(im);f=lambda p:((p[0]+28000)/10,(88500-p[1])/10.4)
for n in S:
    for l in S[n]:g.line([f(p) for p in l],fill=(225,225,225))
C=['red','blue','green','orange','purple','brown','teal','magenta','navy','olive']
for i,(k,(P,W)) in enumerate(D.items()):
    g.line([(f(p)[0]+i%5-2,f(p)[1]+i%3-1) for p in P[::3]],fill=C[i%10],width=2);g.text(f(P[-1]),k,fill=C[i%10]);g.text(f(P[len(P)//2]),k,fill=C[i%10])
im.save('/tmp/w/tr1.png')

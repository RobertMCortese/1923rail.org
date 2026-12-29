import numpy as np
from lpmap import warp
from scipy.ndimage import gaussian_filter,uniform_filter
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
X0,X1,Z0,Z1=-18000,9000,27000,63000;S=5.
def row(z):
    A=warp(X0,X1,z,z+3000,S)[...,:3].astype(int);bl=((A[...,2]-A[...,0]>12)&(A[...,2]>90)).astype(np.float32);return A,bl
R=[row(z) for z in range(Z1-3000,Z0-1,-3000)]
A=np.vstack([r[0] for r in R]).astype(np.uint8);B=np.vstack([r[1] for r in R]);D=gaussian_filter(B,12)[::4,::4];np.save('/tmp/w/net/fre/blue.npy',D);print(D.shape)
im=Image.fromarray(A[::6,::6]);im2=Image.fromarray(np.clip(D*400,0,255).astype(np.uint8)).resize(im.size).convert('RGB');g=ImageDraw.Draw(im2)
for l in('fre','nil'):
    q=np.load(f'/tmp/w/net/{l}/line.npz')['S']
    for d in(g,ImageDraw.Draw(im)):d.line([((p[0]-X0)/30,(Z1-p[1])/30) for p in q],fill='red')
for d in(g,ImageDraw.Draw(im)):
    for k in range(0,900,100):d.line([(k,0),(k,8)],fill='red');d.text((k,8),str((X0+k*30)//1000),fill='red')
    for k in range(0,1200,100):d.line([(0,k),(8,k)],fill='red');d.text((9,k-5),str((Z1-k*30)//1000),fill='red')
c=Image.new('RGB',(1800,1200));c.paste(im,(0,0));c.paste(im2,(900,0));c.save('/tmp/w/v.png')

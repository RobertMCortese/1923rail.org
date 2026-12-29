import sys;sys.path.insert(0,'/tmp/w/pen/t')
import numpy as np
from PIL import Image
from lpm import warp
x0,z1,W,H,S=-41600,78400,55040,62400,16
R=[]
for z in range(z1,z1-H,-9600):R.append(warp(x0,x0+W,max(z-9600,z1-H),z,S,200))
A=np.vstack(R);A[(A==235).all(-1)]=(239,226,189);im=Image.fromarray(A).resize((1720,1950),Image.BOX);im.save('/tmp/w/pen/mappen.jpg',quality=72);print(A.shape)

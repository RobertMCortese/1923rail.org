"""Survey map of the whole loop on the ride's metre grid, for the corner map (32 m a pixel)."""
import numpy as np
from PIL import Image
from lpmap import warp
x0,z1,W,H,S=-8000,30400,54000,56400,16
rows=[]
for z in range(z1,z1-H,-9600):
    A=warp(x0,x0+W,max(z-9600,z1-H),z,S,200);rows.append(A)
A=np.vstack(rows);im=Image.fromarray(A).resize((1688,1763),Image.BOX);im.save('/work/ride/maploop.jpg',quality=72);print(A.shape)

import numpy as np
S=np.load('/tmp/w/net/mtc/line.npz')['S']
def at(x,z):
    d=np.hypot(S[:,0]-x,S[:,1]-z);i=int(d.argmin());assert d[i]<30,(x,z,d[i]);return i*5
ST=[('Oak Grove',11565,-56031),('El Estero',10900,-56027),('Del Monte and Figueroa',10590,-55984),('Alvarado Street',10260,-55927),('Custom House',10190,-55699),('Presidio Gate',10139,-55470),('Reeside Avenue',9935,-55080),('Hoffman and Lighthouse',9560,-54560),('Prescott and Lighthouse',9400,-54333),('David Avenue',9255,-54193),('First and Lighthouse',8940,-53980),('Eighth and Lighthouse',8600,-53916),('Forest and Lighthouse',8140,-53733),('Seventeenth and Lighthouse',8015,-53622),('Pacific Grove depot',8100,-53368)]
def parts():return [('O4',0,(len(S)-1)*5,[[n,at(x,z),0,'s'] for n,x,z in ST])]
if __name__=='__main__':print(parts())

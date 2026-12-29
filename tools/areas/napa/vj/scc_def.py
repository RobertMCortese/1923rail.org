"""Stops of Santa Cruz's Ocean Cliff and Laveaga cars (U2, U3). On record: Martin Boulevard, the end of Pacheco Avenue, Vue de l'Eau, the Lower Plaza; the other corners are guesses."""
import numpy as np
LN={k:np.load(f'/tmp/w/net/{k}/line.npz')['S'] for k in('ocl','lav')}
def at(k,xz):
    d=np.hypot(*(LN[k]-np.array(xz)).T);i=int(d.argmin());assert d[i]<30,(k,xz,d[i]);return i*5
ST={'ocl':[('Soquel and Pacific',(-1965,-14740)),('Lower Plaza',(-2060,-14380)),('Mission Hill',(-2330,-14304)),('Mission and Walnut',(-2800,-14815)),('Mission and Bay',(-3225,-15485)),('Mission and Younglove',(-3530,-15930)),('Garfield Park',(-3108,-16300)),('Woodrow and Delaware',(-3017,-16590)),("Vue de l'Eau",(-2954,-16965))],
'lav':[('Soquel and Pacific',(-1965,-14740)),('Lower Plaza',(-2025,-14352)),('Water and Ocean',(-1570,-14064)),('Water and Branciforte',(-905,-13834)),('Morrissey and Water',(-305,-13840)),('Martin Boulevard',(50,-13000)),('De Laveaga Park',(112,-12718))]}
ID={'ocl':('oceancliff',1020000,'Ocean Cliff car'),'lav':('laveaga',1030000,'Laveaga car')};KEY={'ocl':'U2','lav':'U3'};LOF={'U2':'ocl','U3':'lav'}
def name(k,n):return f'{n} ({ID[k][2]})' if n in('Soquel and Pacific','Lower Plaza') else n
def parts():return [(KEY[k],0,(len(LN[k])-1)*5,[[name(k,n),at(k,p),0,'s'] for n,p in ST[k]]) for k in ST]
if __name__=='__main__':print(parts())

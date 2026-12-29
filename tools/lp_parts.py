"""How the loop is cut into landscapes, and where the stops are (metres from the Santa Cruz end of the mountain line)."""
G0=39620.96;LOOP=168100.96;SC=-190;LG=128542
# key, first and last metre of track, swap point at the end, stations [name, s, side or 0, kind]
P=[
 ('3',-900,14450,[['Santa Cruz',-190,0],['Casino',1000,0,'s'],['Seabright',2050,0,'s'],['Walti',2800,0,'s'],['Twin Lakes',3600,0,'s'],['Del Mar',5650,0,'s'],['Capitola',7640,1],['New Brighton',9250,0,'s'],['Aptos',12960,0]]),
 ('4',11500,34400,[['Aptos',12960,0],['Farley',14000,0,'s'],['Leonard',17350,0,'s'],['Manresa',18600,0,'s'],['Ellicott',22000,0,'s'],['Nuga',26750,0,'s'],['Watsonville',30350,0],['Watsonville Junction',32950,0]]),
 ('5',31500,47400,[['Watsonville Junction',32950,0],['Vega',37500,0,'s'],['Aromas',41950,0],['Logan',44150,0],['Chittenden',45950,0]]),
 ('6',44500,65600,[['Chittenden',45950,0],['Newria',48900,0,'s'],['Betabel',50700,0,'s'],['Sargent',53650,0],['Corporal',56000,0,'s'],['Miller',58150,0,'s'],['Carnadero',60150,0,'s'],['Gilroy',64050,1]]),
 ('7',62600,81500,[['Gilroy',64050,1],['Rucker',70050,1,'s'],['San Martin',73500,1],['Tennant',77800,1,'s'],['Morgan Hill',79950,-1]]),
 ('8',78500,93800,[['Morgan Hill',79950,-1],['Madrone',82850,-1],['Perrys',87600,-1,'s'],['South Coyote',90000,-1,'s'],['Coyote',92300,-1]]),
 ('9',90800,114300,[['Coyote',92300,-1],['Pomar',96700,-1,'s'],['Edenvale',101250,-1],['Hillsdale',104350,-1,'s'],['San Jose',112700,0]]),
 ('10',111200,129350,[['San Jose',112700,0],['College Park',113480,0,'s'],['West San Jose',114800,0],['Campbell',120700,1],['Vasona',124900,0],['Los Gatos',LG,0]])]
SWAP={k:st[-1][1]+42 for k,a,b,st in P}
def load():
    import numpy as np;d=np.load('/tmp/w/loop/line.npz');return d['S'],d['s']
if __name__=='__main__':
    import numpy as np
    S,s=load()
    for k,a,b,st in P:
        m=(s>=a)&(s<=b);l,h=S[m].min(0)-1300,S[m].max(0)+1300;print(k,(l/1000).round(1),(h/1000).round(1),'cells',((h-l)/6).round(),round(np.prod((h-l)/6)/1e6,1),[(q[0],*np.round(S[np.searchsorted(s,q[1])]/1000,2).tolist()) for q in st])

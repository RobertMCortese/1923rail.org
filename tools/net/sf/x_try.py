from msr_route import *
import msr_routes,sys
R={
 '51':[[-36536,75000],'Powell','Jackson','Steiner','Washington','Fillmore'],
 '52':[[-35470,76075],'Sacramento','Fillmore'],
 '53':['18th','Castro','26th'],
 '54':['Polk','Pacific','Divisadero'],
 '55':['Broadway','Fillmore','Marina Blvd'],
 '56':['Bryant','10th','Polk','Hayes','Larkin','McAllister','Leavenworth','Post','Montgomery'],
 '57':['Sacramento','Divisadero','Jackson'],
 '59':['Mission','Bosworth','Lippard'],
 '41':['Market','2nd','Brannan','3rd','Townsend'],
}
for k,r in R.items():
    try:
        P,W=route(r);t=np.gradient(P,axis=0);h=np.unwrap(np.arctan2(t[:,1],t[:,0]));print(k,len(P)*5,'maxturn/5m %.2f'%abs(np.diff(h)).max(),[tuple(np.round(w).astype(int)) for w in W],flush=True)
    except BaseException as e:print(k,'ERR',e)

"""Railroads in and around Stockton in 1923 on the ride's grid: the Southern Pacific and the Western Pacific through the town, the Santa Fe across it (the Western Pacific off the sheet, the others today's track on the lines of the sheet), the Southern Pacific's Milton and Oakdale branch and the Stockton Terminal and Eastern (read off the sheet)."""
import numpy as np,os,pickle
C='/tmp/w/net/st/rails.pkl'
def make():
    import sys;sys.path.insert(0,'/work/net/ml');from liv_wp import route
    A=lambda *p:np.array([(59300+4.*x,96200-4.*y) for x,y in p]);B=lambda *p:np.array([(59333.78+3.75*x,98560.49-3.75*y) for x,y in p])
    D=lambda *p:np.array([(59300+6.*x,99000-6.*y) for x,y in p])
    R={'sp':route([(63155,90500),(62880,94000),(62166,96946),(61900,99300)]),'wp':D((370,0),(395,100),(430,200),(462,262),(478,300),(495,362),(511,425),(527,488),(549,575),(571.7,663),(596.8,760.5),(611.5,832.5),(629,906),(626,918),(619.3,974.5),(617,995),(613,1100),(605,1400)),'sf':route([(57600,93060),(61460,93940),(62780,94252),(64020,94600)])}
    R['oak']=A((880,238),(905,222),(935,210),(965,201),(1010,192),(1045,178),(1070,160),(1095,152),(1130,146),(1200,116),(1290,78),(1400,42));R['ste']=B((829,680),(829,600),(832,582),(845,574),(930,548),(1060,506),(1250,450),(1450,392));pickle.dump(R,open(C,'wb'));return R
_r=pickle.load(open(C,'rb')) if os.path.exists(C) else make()
R=[(k,dict(second=1) if k=='sp' else {},np.asarray(v,float)) for k,v in _r.items()]
if __name__=='__main__':
    from PIL import Image,ImageDraw;im=Image.fromarray(np.load('/tmp/w/net/st/sheet.npy')[500:3800,900:4000][::3,::3]);d=ImageDraw.Draw(im)
    for k,_,p in R:print(k,len(p),p[0].round(),p[-1].round());d.line([((x-59300)/6,(99000-z)/6) for x,z in p],fill=(255,0,0) if k!='wp' else (0,0,255),width=2)
    for P in pickle.load(open('/tmp/w/net/st/plan.pkl','rb'))[2].values():d.line([((x-59300)/6,(99000-z)/6) for x,z in P[0]],fill=(230,0,220),width=1)
    im.save('/tmp/w/stk/rl.png')

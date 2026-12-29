"""The branch into Lodi (Lodi Avenue and Sacramento Street), appended to the main line's file as metres 100000 on."""
import numpy as np
LW='/tmp/w/net/cct/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];m=s<99000;S,s=S[m],s[m]
A=S[(s>=21420)&(s<=21600)][::12];e=S[s==21640][0] if (s==21640).any() else A[-1];t=S[s==21700][0]-S[s==21640][0];t/=np.linalg.norm(t)
C=np.array([e[0]+t[0]*(114676-e[1])/t[1],114676.])   # where the main line would meet Lodi Avenue
P=np.vstack([A,C,[(64640,114682),(64089,114689),(63928,114695),(63783,114686),(63506,114663),(63216,114637),(62973,114615),(62726,114596),(62729,114744),(62735,114877),(62739,115006),(62745,115141),(62750,115274),(62753,115345)]]);R={len(A):190.}
i0=len(A)+8;R[i0]=24.
o=[P[0]]
for i in range(1,len(P)-1):
    a,b,c=P[i-1:i+2];u=(a-b)/np.linalg.norm(a-b);v=(c-b)/np.linalg.norm(c-b);th=np.arccos(np.clip(-u@v,-1,1));r=R.get(i,400.);d=min(r*np.tan(th/2),.45*np.linalg.norm(a-b),.45*np.linalg.norm(c-b))
    if th<.002:o.append(b);continue
    r=d/np.tan(th/2);p=b+u*d;q=b+v*d;n=(u+v)/np.linalg.norm(u+v);c0=b+n*r/np.cos(th/2);a0,a1=np.arctan2(*(p-c0)[::-1]),np.arctan2(*(q-c0)[::-1]);da=(a1-a0+np.pi)%(2*np.pi)-np.pi
    o+=[c0+r*np.array([np.cos(a0+da*k),np.sin(a0+da*k)]) for k in np.linspace(0,1,max(3,int(abs(da)*r/3)))]
o.append(P[-1]);o=np.array(o);c=np.r_[0,np.cumsum(np.hypot(*np.diff(o,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];w=np.arange(0,c[-1],5.);B=np.c_[np.interp(w,c[k],o[k,0]),np.interp(w,c[k],o[k,1])]
print('branch',len(B)*5);[print(n,round(w[np.hypot(*(B-q).T).argmin()])) for n,q in(('junction',(65300,114400)),('Cherokee Lane',(63720,114680)),('Sacramento & Lodi Av',(62727,114620)),('Pine',(62739,115035)),('Elm',(62747,115170)),('Locust',(62752,115310)))]
np.savez(LW+'line.npz',S=np.vstack([S,B]),s=np.r_[s,w+100000])

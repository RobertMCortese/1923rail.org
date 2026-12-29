import pickle,sys;from rv import view
N,L,PS=pickle.load(open('/tmp/w/net/st/plan.pkl','rb'));view(-36000,-26500,87000,95000,6,'/tmp/w/v3.jpg',over=('none',),paths=[p[0] for p in PS.values()],sc=1.2)

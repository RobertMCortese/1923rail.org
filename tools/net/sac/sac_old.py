"""The streets the sheet of 1911 shows and houses per 100 m square, once for the whole city -> old.pkl"""
import pickle,cct_towns as C
C.BOX['sac']=(40300,48300,159000,166300)
R,HG,o=C.region('sac');pickle.dump((R,HG,o),open('/tmp/w/net/sac/old.pkl','wb'))

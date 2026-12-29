"""Survey sheets of Vallejo and the Napa Valley on the ride's metre grid. npmap.py SET x0 x1 z0 z1 metres_per_pixel OUT.png  (SET old or new)"""
import sys,lpmap
N='/tmp/w/net/np/';S=sys.argv[1] if __name__=='__main__' else 'old'
SETS={'old':{'nmi':(N+'Mare_Island_298113_1916.pdf',(-122.5,38,-122.25,38.25)),'nso':(N+'Sonoma_301738_1942.pdf',(-122.5,38.25,-122.25,38.5)),'nsh':(N+'St_Helena_298976_1942.pdf',(-122.5,38.5,-122.25,38.75)),'nca':(N+'Calistoga_465409_1927.pdf',(-122.75,38.5,-122.5,38.75)),'nmv':(N+'Mt_Vaca_466014_1921.pdf',(-122.25,38.25,-122,38.5))},
 'new':{'nm2':(N+'Mare_Island_292723_1949.pdf',(-122.375,38,-122.25,38.125)),'ncw':(N+'Cuttings_Wharf_289711_1949.pdf',(-122.375,38.125,-122.25,38.25)),'nna':(N+'Napa_293424_1951.pdf',(-122.375,38.25,-122.25,38.375)),'nbe':(N+'Benicia_288319.pdf',(-122.25,38,-122.125,38.125))}}
def use(s):lpmap.SH=SETS[s];lpmap.shift=lambda k,x,z:(0,0);return lpmap.warp
if __name__=='__main__':
    from PIL import Image
    x0,x1,z0,z1,m=map(float,sys.argv[2:7]);Image.fromarray(use(S)(x0,x1,z0,z1,m,600 if S=='old' else 400)).save(sys.argv[7]);

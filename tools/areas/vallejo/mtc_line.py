"""Monterey and Pacific Grove streetcar as it ran in 1923: Oak Grove, Del Monte Avenue, Alvarado, Lighthouse Avenue, Seventeenth Street to the depot in Pacific Grove.
On record: Oak Grove, Alvarado, Lighthouse, 17th, the Southern Pacific depot, one track. Guess: the way from the foot of Alvarado to Lighthouse. Corners from today's street lines and the sheet of 1913."""
import sys;sys.path.insert(0,'/work/net')
import numpy as np
from sar_line import make
R=[(11610,-56032),(11442,-56028),(11293,-56027),(11182,-56025),(11040,-56024),(10846,-56028),(10709,-56005),(10602,-55986),(10498,-55969),(10401,-55952),(10320,-55938),(10231,-55921),(10241,-55883),(10238,-55800),(10226,-55704),(10202,-55702),(10121,-55678),(10125,-55600),(10136,-55548),(10142,-55508),(10138,-55449),(10151,-55412),(10177,-55356),(10188,-55302),(10185,-55271),(10169,-55238),(10151,-55205),(10093,-55166),(9958,-55097),(9906,-55049),(9844,-54961),(9762,-54845),(9703,-54761),(9620,-54644),(9539,-54530),(9451,-54405),(9364,-54282),(9289,-54176),(9240,-54200),(9195,-54205),(9151,-54157),(9127,-54131),(8979,-53994),(8935,-53979),(8840,-53950),(8745,-53935),(8650,-53921),(8508,-53905),(8425,-53882),(8332,-53834),(8290,-53812),(8197,-53763),(8093,-53708),(8003,-53658),(8031,-53573),(8070,-53460),(8110,-53338)]
if __name__=='__main__':
    S,u=make(R,'mtc');h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));k=abs(np.gradient(h,5));print([(int(a),*S[i].round().astype(int)) for i,a in enumerate(u) if k[i]>1/16][::2])

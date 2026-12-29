"""Sacramento's streetcars of 1923 by today's street names. The route table is from 1932 (Wikipedia, Streetcars in Sacramento) with the suburb histories of W. Burg; what is a guess for 1923 is said in notes_sacramento_cars.md."""
from sac_lib import xz
D=xz(-742,1150)   # Second and I Streets, in front of the depot of 1879
R={
 'J':[D,'2nd St','J St','28th St','Broadway St','35th St','5th Ave'],
 'T':['Alhambra Blvd','G St','7th St','T St','28th St'],
 'E':[D,'2nd St','J St','46th St','T St','48th St','V St'],
 'P':[D,'2nd St','K St','10th St','P St','28th St','Broadway St','Stockton Blvd'],
 'M':[D,'2nd St','K St','15th St','M St E','28th St'],
 '2':[D,'2nd St','K St','21st St','5th Ave','35th St'],
 'X':['J St','10th St','Riverside Blvd',xz(330,-2300)],
 '3':[D,'2nd St','I St','3rd St','P St','10th St'],
 '9':[D,'2nd St','I St','3rd St','T St','6th St'],
 'C':['Alhambra Blvd','C St','15th St','I St','8th St','M St W','2nd St'],
}

"""The East Bay's city cars of 1923 by today's street names, each from its downtown end outward. Sources: notes/research_eastbay_cars.md (the list of 1932 with every street, Berkeley's map of 1920, Railroad Commission decisions)."""
G='Martin Luther King Jr Way'   # Grove Street
T=['the dam','Oak St','13th St','Washington St','8th St'];T2=['the dam','Oak St','13th St','Clay St']   # the cars from the east came in over the dam at the foot of Lake Merritt
R={
 # from downtown outward
 '2':['5th St','Broadway','San Pablo Ave',[-27190,87330]],
 '3':['Pine St','8th St','Washington St','San Pablo Ave',G,'University Ave','Shattuck Ave'],
 '4':['2nd St','Broadway','Telegraph Ave','Shattuck Ave','University Ave'],
 '5':['2nd St','Broadway','Telegraph Ave','Bancroft Way','Shattuck Ave'],
 '6':['8th St','Broadway','College Ave','Bancroft Way','Shattuck Ave'],
 'B':['8th St','Broadway','24th St','Harrison St','Oakland Ave','Linda Ave','Piedmont Ave','Rio Vista Ave'],
 'C':['Yerba Buena Ave','Hollis St','Adeline St','24th St','Market St','14th St','Webster St','Grand Ave','Fairview Ave','Oakland Ave'],
 'L':['12th St','Broadway','Grand Ave','Lakeshore Ave','Walavista Ave','Portal Ave'],
 # from the east into downtown
 'A':['35th Ave',('Macarthur Blvd',[-20700,77000]),'14th Ave','E 18th St','1st Ave','the dam','Twelfth','Broadway','Piedmont Ave','Pleasant Valley Ave','Arroyo Ave','Grand Ave','Park Way','Highland Ave','Crocker Ave'],
 'H':['Fruitvale Ave','E 27th St','25th Ave','E 21st St','14th Ave','E 18th St','1st Ave','the dam','Twelfth','12th St','Wood St'],
 'K':[[-16440,75340],'Leona way','Courtland Ave','Foothill Blvd','42nd Ave','East 14th',*T2],
 'B2':['Macarthur Blvd','38th Ave','East 14th',*T],
 'P':['Leimert Blvd','Park Blvd','E 18th St','1st Ave',*T2],
 'F':['Courtland Ave','Foothill Blvd','1st Ave',*T2],
 '8A':['13th Ave','E 28th St','11th Ave','E 24th St','8th Ave','E 18th St','1st Ave',*T2],
 # Berkeley
 'D':['Regal Rd','Euclid Ave','Hearst Ave','Oxford St','University Ave',G,'The Alameda','Los Angeles Ave','Arlington Ave','Coventry Rd'],
 'N':['Los Angeles Ave','Spruce St','Rose St','Oxford St','University Ave',G,'The Alameda','Solano Ave'],
 '1':['Adeline St','Alcatraz Ave','College Ave','Bancroft Way','Telegraph Ave'],
 'As':['San Pablo Ave','Ashby Ave','Claremont Ave'],
 'Dw':['University Ave','6th St','Dwight Way','College Ave'],
 'U':['3rd St','University Ave','Shattuck Ave'],
 # the short ones
 '23':['East 14th','23rd Ave','E 27th St'],
 'Fr':['31st Ave','E 10th St','Fruitvale Ave','Macarthur Blvd'],
 '90':['East 14th','90th Ave','Macarthur Blvd'],
 'Ro':['College Ave','Broadway','Broadway Ter',[-21500,81376]],
 'Pk':['Halleck St','Park Ave','San Pablo Ave'],
 'Ce':['Pleasant Valley Ave','Piedmont Ave',[-22210,80430]],
 'Ch':['8th St','Chestnut St','2nd St'],
}

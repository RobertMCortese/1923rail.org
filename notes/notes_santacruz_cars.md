# Santa Cruz's other streetcars, 1923 (landscapes U2 and U3, cliffcar.js, version 27)

Metres: Ocean Cliff line 1020000 (4,095 m), Laveaga line 1030000 (3,530 m). Both run from Soquel and Pacific past the Lower Plaza.

## On record
- Union Traction Company lines and their dates: https://www.santacruztrains.com/2021/04/streetcars-union-traction-company.html
- Vue de l'Eau stop and its building: https://www.santacruztrains.com/2020/11/car-stops-vue-de-leau.html
- Laveaga line: https://www.santacruztrains.com/2021/05/car-stops-laveaga.html
- Route Mission, Younglove, Errett Circle, Woodrow, Cliff Drive: Railroad Commission decision 14596 of 1924, https://files.cpuc.ca.gov/LegacyCPUCDecisionsAndResolutions/Decisions/Decisions_D11601_to_D25900/D14596_19250224_A10572.pdf
- Tabernacle at Garfield Park: https://history.santacruzpl.org/omeka/items/show/9293 ; air photo of 1919: https://history.santacruzpl.org/omeka/items/show/140239
- Wooden lighthouse of 1869: https://www.lighthousefriends.com/light.asp?ID=87
- Sea birds of West Cliff: https://santacruzbirdclub.org/birding-in-santa-cruz/birding-guide-to-santa-cruz-county/mid-county-coast/santa-cruz-municipal-wharf-and-west-cliff-drive/

## Guessed
- Exact corners of most stops, how often cars ran, bridge details, shapes and colours of buildings, which lots had houses, the arch rock's shape.
- The last car day: santacruztrains says January 15, 1926; Wikipedia says January 1925. The marker uses 1926.

## Not built
- The Cliff Street spur of 1911 (Casa del Rey to Union Depot): unclear whether it still ran in 1923.
- No recordings yet for pigeon guillemot, Brandt's cormorant, black oystercatcher, brown pelican.

## Rules learned
- A landmarks3 wrapper must pass the ORIGINAL key argument on; other wrappers test for a missing key. Check with tools/net/lm.js (counts landmark meshes per landscape).
- Things standing in the sea are built directly in a landmarks3 wrapper, because the site placer moves them to land.
- Rails of crossing car lines are lifted onto the road and joined across the main street in mainstreet.js; back lots of downtown San Jose are in cityblocks.js.

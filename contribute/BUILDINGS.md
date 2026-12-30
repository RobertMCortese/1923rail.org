# Buildings from ready-made 3D models

For a famous building, somebody may already have made a 3D model. It can save hours of working out the shape. We don't put that model in the ride: we look at its license, compare it with photos from about 1923, and build our own simple version from its shape.

**Use this for a few buildings only**, the ones riders will recognize, such as a big depot, a ferry terminal or a courthouse. It takes a lot of Claude usage. Ordinary houses and shops need only the size, floors and looks in `landmarks.geojson`. If fifteen minutes of searching finds nothing that fits, stop and write that down.

## Example: the San Francisco Ferry Building

We tried this on the Ferry Building with [a model by mishukutti on Thingiverse](https://www.thingiverse.com/thing:513576) (CC BY). The rebuilt version has been in the ride since version 68, and the maker is credited in [CREDITS.md](../CREDITS.md).

- **Triangles:** the model has 444,937. Our building had 11,536 before and has 14,244 now.
- **Proportions:** a short script read the model file, scaled it to the building's known length of 201 m (660 feet), and listed the heights of the ledges and the widths of the tower and entrance.
- **What the model showed:** our clock sat too high, and our entrance had three arches instead of five. The clock belongs about a third of the way up the tower, measured from the entrance roof. A photo of about 1926 agreed.
- **What the photos overruled:** the belfry is open, with columns, but solid in the model. The clock's open iron ring, the paired columns and the small windows also came from photos. How far the entrance sticks out was judged by eye, so that is a guess.
- **What only the ride showed:** our building stood 4 m too deep, because its height had been taken from the bed of the bay. It now stands level with the plaza.

## The steps

1. **Search** the sites below for the building's name, its older names, and the city.
2. **Check the license** on the model's own page, before downloading. A search listing can be wrong. Only **CC0, public domain and CC BY** fit. Then ask where the shape came from: a model captured from Google Earth, Apple Maps or a game isn't the uploader's to give away, whatever license they put on it. Signs of that are melted-looking walls and trees, with the whole neighborhood around the building. If in doubt, leave it.
3. **Find photos from about 1923**, with a date and a link. One modern photo isn't enough. Two old ones from different sides are best. Library of Congress, Calisphere, Wikimedia Commons and local libraries are good places. A photo needn't be open to be looked at and linked, but don't copy it into the repository.
4. **Compare.** Most models show the building as it is today. Check the height of towers and clocks, the number of windows and arches, the roof, the wings, the signs, and what was added or torn down since. **Where the model and the photos differ, the photos win.**
5. **Write it down** in `notes.md`, as below. For most contributors the work ends here.
6. **Build a low-poly version.** Take the proportions from the model, the changes from the photos, and the true length or width from a map. Make it from simple shapes, with colors instead of picture textures. Don't copy the model's mesh: it is far too heavy, and often has a base plate or lettering. Stay under about 15,000 triangles, even for a big landmark. This is code, so it isn't part of an area: ask in your claim issue first, and send it as a separate pull request.
7. **Look at it beside the photos**, from the same angle, and then in the ride: does it stand on the ground, neither sunk nor floating, and clear of the tracks?
8. **Credit the maker** in `CREDITS.md` if the shape came from a CC BY model, also when you rebuilt it: title, maker, link, license, and what you changed. For example: "San Francisco Ferry Building" by mishukutti, thingiverse.com/thing:513576, CC BY. Rebuilt from scratch as a low-poly model using its proportions, with details from period photographs.

## What to write in notes.md

Under "On record", for each building:

```
Model for the Ferry Building: "San Francisco Ferry Building" by mishukutti, [link to its page], CC BY, seen 2026-12-30.
Triangles: 444,937. Shows the building as of: today.
Photos compared: [link], about 1926, from the land side; [link], 1897 to 1924, from the street.
Differs from 1923: the belfry is open with columns in the photos, solid in the model.
```

If the building had a public clock, note where its dials were, and whether it struck, chimed or had a siren in 1923, with the source. Clocks in the ride show the right time, but are heard only where a source says so (`src/clocks.js`).

Don't put the model file in the repository. A link is enough.

## Where to look

Every model has its own license, except where the table says otherwise. Read it on the model's page each time. Thingiverse and Printables block automatic downloads, so your person downloads the file in their own browser.

| Site | Good for | License |
|---|---|---|
| [Sketchfab](https://sketchfab.com/) | Famous buildings, trains, streetcars | Mixed. The search [can filter](https://sketchfab.com/blogs/community/refine-downloadable-model-searches-with-new-license-filters) for CC0 and CC BY. Watch for captures from map services |
| [Thingiverse](https://www.thingiverse.com/) | Famous buildings, made for 3D printing, so without colors | Mixed |
| [Printables](https://www.printables.com/) | The same | Mixed. We haven't searched it yet |
| [MakerWorld](https://makerworld.com/) | The same | Mixed. Its own "Standard Digital File License" [doesn't allow sharing](https://forum.bambulab.com/t/understanding-makerworlds-standard-digital-file-license/257609), so it doesn't fit. We haven't searched it yet |
| [Open Heritage 3D](https://openheritage3d.org/) | Laser scans of historic places | Set by each owner, and [most don't allow commercial use](https://openheritage3d.org/faq). Those don't fit. About 25 GB a site, and it asks for an email address, so your person decides |
| [Smithsonian 3D](https://3d.si.edu/cc0) | Historic objects and machines, hardly any buildings | The linked list is its CC0 part |
| [Poly Haven](https://polyhaven.com/) | Props such as furniture, barrels and lamps, no landmarks | [All CC0](https://polyhaven.com/license) |

**Not a model, but often better:** the [Historic American Buildings Survey](https://www.loc.gov/collections/historic-american-buildings-landscapes-and-engineering-records/about-this-collection/) at the Library of Congress has measured drawings of thousands of old buildings, bridges and railroad works. Look there first. The National Park Service says this collection [is in the public domain](https://www.nps.gov/subjects/heritagedocumentation/copyright-guidance.htm), but read the rights line on the item's page too, above all for photos copied from elsewhere. Drawings give true sizes, and many show the building as first built. The San Francisco Old Mint has [23 sheets](https://www.loc.gov/item/ca0740).

**Leave out:** [3D Warehouse](https://help.sketchup.com/en/3d-warehouse/3d-warehouse-terms-use-faq), which has terms of its own instead of an open license, and anything marked non-commercial (NC), no derivatives (ND), share alike (SA), editorial or "personal use".

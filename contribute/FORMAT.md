# The files of an area

An area is a folder `areas/<state>-<place>/` with these files and nothing else. All are plain data: no code, no pictures, no sounds. [areas/ca-south-san-francisco](../areas/ca-south-san-francisco) is a complete small example.

| File | Holds | Needed |
|---|---|---|
| `area.json` | name, bounding box, who to credit | yes |
| `sources.json` | every source, with its license | yes |
| `lines.geojson` | the track of each line | yes |
| `stops.geojson` | stations and stops | yes |
| `landmarks.geojson` | what riders see and can read about | yes |
| `structures.geojson` | bridges, tunnels, crossings, car barns | if there are any |
| `services.json` | timetables, headways, cars | if anything is known |
| `notes.md` | what is certain, what is guessed, what is missing | yes |

Rules for all of them:

- Coordinates are `[longitude, latitude]` in WGS84, with six decimals.
- **A field you don't know is `null`, never left out and never invented.**
- `"confidence": 2` means a source you opened says so. `"confidence": 1` means part of it is a guess, and then `"guessed"` says which part.
- `"sources"` is a list of ids from `sources.json`.
- All text is your own words, in plain text. No HTML, no email addresses, no copied paragraphs.

## area.json

`format` (1), `area` (same as the folder), `title`, `region`, `base_year` (1923), `license` ("CC-BY-4.0"), `credit` (list of public names), `bbox` ([west, south, east, north]).

## sources.json

A list. Each source has:

- `id`: small letters, digits, hyphens
- `title`, `url`. If it isn't online, `url` is null and `where` says where it is, such as "Fresno County Library, local history room"
- `license`: `public-domain`, `cc0`, `cc-by`, `cc-by-sa`, `odbl`, `nc-or-nd`, `copyright` or `unknown`
- `use`: `data` if you traced or copied shapes or tables from it, `facts` if you only learned facts from it
- `read`: true if you opened it and read the fact there. False if you only saw a search result or remember it
- `attribution`: the credit line, needed for `cc-by` used as data

Only `public-domain`, `cc0` and `cc-by` sources may be used as `data`.

## lines.geojson

One LineString for each line, or for each track where two tracks lie well apart.

| Field | Meaning |
|---|---|
| `id` | small letters, digits, hyphens |
| `name`, `company` | as they were in 1923 |
| `kind` | `steam`, `interurban`, `streetcar`, `cable`, `ferry`, `other` |
| `use` | `passenger`, `freight`, `both` |
| `power` | `steam`, `wire`, `third rail`, `cable`, `battery`, `gasoline`, `horse`, `none`, `other`, or null |
| `runs_on` | which streets or private way, stretch by stretch, in order; which side or the middle; paved or dirt if known |
| `tracks`, `gauge_mm` | number of tracks; 1435 is standard gauge. Or null |
| `from_year`, `to_year` | first and last year of service. `to_year` null if not known |
| `traced` | how you got the shape, in a sentence |
| `traced_from` | ids of the maps it was traced from. These need `"use": "data"` |
| `confidence`, `guessed`, `sources` | see above |

Draw it as the track ran: passing loops, wyes, the loop or stub at the end, real curves at street corners. Put a point at least every 500 m, and one every few metres in curves. Lines that met share the same point.

## stops.geojson

`name` (as in the timetable), `line`, `placed` (`timetable`, `map`, `address`, `place name`, `estimate`), `mile` (the timetable's milepost, or null), `side` (which side of the track the building or platform was on, or null), `building` (depot, shelter, only a sign, and what it looked like, or null), `confidence`, `guessed`, `sources`.

Two different places can't have the same stop name: riders choose stops by name. Write "Main and First" and "Oak and First", not "First" twice.

## structures.geojson

`kind` (`bridge`, `trestle`, `tunnel`, `crossing`, `junction`, `yard`, `engine house`, `car barn`, `power house`, `water tank`, `turntable`, `wharf`), `name`, `line`, `length_m`, `looks` (steel truss, wooden trestle, number of spans, or null), `confidence`, `guessed`, `sources`.

A tunnel is two entries, one for each portal, with the same length. A `crossing` is where another railroad crosses. The name says which one.

## landmarks.geojson

`name`, `line` (the nearest), `text` (at most 400 characters, what a rider would like to know), `placed`, `built`, `gone` (years or null), `looks`, `width_m`, `depth_m`, `floors` (or null), `confidence`, `guessed`, `sources`.

The point is the middle of the building. **A building may not stand on a track.** The exception is one that trains really pass under or through, such as an underground entrance or Grand Central Terminal in New York. Then add `over_track` with a sentence on how it worked.

## services.json

A list, one for each kind of service: `line`, `name` (which way, and which train), `minutes_between` or `times` ([stop, "HH:MM"] pairs), `first`, `last`, `trip_minutes`, `cars` (type, length, seats, colour, builder, all in one text), `confidence`, `guessed`, `sources`.

## notes.md

Five headings, all filled in: `## On record`, `## Guesses`, `## Not running in 1923`, `## Gaps`, `## How the lines were traced`.

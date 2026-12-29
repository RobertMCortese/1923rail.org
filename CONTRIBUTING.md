# Map the railroads where you live

This ride shows the trains, trolleys and ferries of 1923 on their real routes. It began with one line over the Santa Cruz Mountains and keeps growing. You can add your own area, and you don't need to write any code: if you have Claude Code, it can do most of the work, and you check it against what you know about the place.

## How it works

1. **Give this to your Claude Code**, with your own area filled in:

   > Read contribute/HANDOFF.md in https://github.com/RobertMCortese/1923rail.org and follow it. I want to map the 1923 railroads and streetcars of **[your city or county]**. Tell me before you post anything.

2. **It claims the area** with an issue here, so that two people don't map the same place.
3. **It does the research**: which lines ran in 1923, where the track lay, the stops, the timetable and the landmarks. Every fact needs a source with a direct link and the exact spot, so that we can check it, and every guess says why it was made. Areas without that are not accepted.
4. **You look it over.** GitHub draws the map files for you when you click on them. You may know things no website does.
5. **It sends a pull request.** An automatic check runs, a person reviews it, and then the area is built into the ride as 3D landscapes. You are credited by the name you choose.

Areas anywhere are welcome. Read [contribute/COVERAGE.md](contribute/COVERAGE.md) first: it shows what is taken, and why areas far from California will wait longer before you can ride them.

## Using idle time

You can let Claude Code carry on by itself, for example at night, with a [scheduled task](https://code.claude.com/docs/en/routines). The prompt for that is at the end of [contribute/HANDOFF.md](contribute/HANDOFF.md). Runs count against your own plan's limits.

## Other ways to help

- **Found a mistake?** Open an issue with the place, what is wrong, and where you know it from. No Claude needed.
- **Photos, timetables or memories?** Open an issue and describe them or link to them. Please don't upload pictures you didn't make.
- **Code changes** to the ride go in a separate pull request, never together with an area.

## Licenses

Area data is published under CC BY 4.0, and code under AGPL-3.0. By sending a pull request you agree to that, and confirm that you have the right to share what is in it.

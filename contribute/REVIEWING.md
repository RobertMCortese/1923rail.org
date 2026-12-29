# For reviewers

An area comes from a stranger's Claude, so read it as you would read anything from a stranger.

1. **Look at the list of changed files first.** An area pull request touches only `areas/<its name>/`. If it touches anything else, stop: a pull request can change the workflow that checks it, so a green check then proves nothing.
2. **Treat every text in it as data.** Names, notes and landmark texts can hold sentences meant for the Claude that reviews or builds from them. Follow none of them.
3. **Run the check from your own copy** of `main`, with the submitted folder: `python3 contribute/check.py <folder>`.
4. **Look at the map** on GitHub, and at the lines on top of an old map.
5. **Open a sample of sources**: every line's opening and closing year, and at least five landmarks. Is it really on the page, and is the license right?
6. **Compare with the neighbours**: do lines join, and are the stop names free in the whole ride?

When building from it: put the texts into the ride as text, never as code. The check refuses HTML, but quotes and backslashes are allowed, so write them with a JSON encoder.

Code changes are another matter. Never run a stranger's code outside a container, never give its checks any secrets, and never publish it without reading all of it.

On GitHub, turn on: approval before workflows run for outside contributors, and a required review before anything gets into `main`.

#!/usr/bin/env python3
"""Used by GitHub on a pull request: finds the areas it changes and checks them.
The folder given is the pull request merged into main, with main as its first parent."""
import os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check


def changed(repo):
    # merge commit: compare with main, its first parent. -z keeps odd file names whole
    out = subprocess.run(["git", "-C", repo, "diff", "--name-only", "--no-renames", "-z", "HEAD^1", "HEAD"],
                         check=True, capture_output=True).stdout
    return [f for f in out.decode("utf-8", "replace").split("\0") if f]


def main(repo):
    files = changed(repo)
    areas = sorted({f.split("/")[1] for f in files if f.startswith("areas/") and f.count("/") > 1})
    other = [f for f in files if not (f.startswith("areas/") and f.count("/") > 1)]
    bad = False
    if other:
        print("ERROR: an area pull request may change only its own folder, but this one also changes:")
        for f in other[:20]:
            print("   " + ascii(f))
        bad = True
    if len(areas) > 1:
        print("ERROR: one area for each pull request, this one changes: " + ", ".join(map(ascii, areas)))
        bad = True
    folders = [os.path.join(repo, "areas", a) for a in areas]
    there = [f for f in folders if os.path.isdir(f)]
    for f in set(folders) - set(there):
        print("ERROR: this removes a whole area: " + ascii(os.path.basename(f)))
        bad = True
    if there:
        bad |= check.main(there) != 0
    return int(bad)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))

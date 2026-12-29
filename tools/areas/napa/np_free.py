"""Freeway banks and interchanges built since 1923, smoothed out of the ground: a line of points for each, 80 m either side."""
import numpy as np
X=lambda x,z,l=260:[[(x-l,z),(x,z+1),(x+l,z)],[(x,z-l),(x+1,z),(x,z+l)]]
FREE=[]

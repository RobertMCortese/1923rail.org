"""Sacramento has no tide water: its two rivers are drawn as streams."""
import numpy as np
from shore import inside
water=marsh=lambda X,Z:np.zeros(np.shape(X),bool)

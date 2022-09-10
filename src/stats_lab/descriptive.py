"""Descriptive statistics: mean, median, mode, variance, IQR, and skewness."""

from __future__ import annotations

from collections import Counter
from typing import Any

import numpy as np
from scipy import stats


def describe_sample(values: list[float] | np.ndarray) -> dict[str, Any]:
    """Compute central tendency, spread, quartiles, and skewness for a numeric sample."""
    arr = np.asarray(values, dtype=float)
    if arr.size == 0:
        raise ValueError("Sample cannot be empty")

    mean = float(np.mean(arr))
    median = float(np.median(arr))

    counts = Counter(np.round(arr, 4).tolist())
    max_freq = max(counts.values())
    modes = sorted(k for k, v in counts.items() if v == max_freq)

    q1, q3 = np.percentile(arr, [25, 75])
    std = float(np.std(arr, ddof=1)) if arr.size > 1 else 0.0
    var = float(np.var(arr, ddof=1)) if arr.size > 1 else 0.0
    skew = float(stats.skew(arr, bias=False)) if arr.size > 2 and std > 0 else 0.0

    return {
        "n": int(arr.size),
        "mean": round(mean, 4),
        "median": round(median, 4),
        "mode": modes[0] if len(modes) == 1 else modes,
        "variance": round(var, 4),
        "std_dev": round(std, 4),
        "q1": round(float(q1), 4),
        "q3": round(float(q3), 4),
        "iqr": round(float(q3 - q1), 4),
        "skewness": round(skew, 4),
    }

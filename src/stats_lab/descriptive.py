"""Chapter II (The Organs): Univariate summaries, CV, Z-scores, kurtosis, and KDE."""

from __future__ import annotations

from collections import Counter
from typing import Any

import numpy as np
from scipy import stats


def describe_sample(
    values: list[float] | np.ndarray,
    weights: list[float] | np.ndarray | None = None,
) -> dict[str, Any]:
    """Compute central tendency, dispersion (CV/IQR), standing (quartiles/z), and shape."""
    arr = np.asarray(values, dtype=float)
    if arr.size == 0:
        raise ValueError("Sample cannot be empty")

    mean = float(np.mean(arr))
    w_mean = (
        float(np.average(arr, weights=np.asarray(weights, dtype=float)))
        if weights is not None
        else mean
    )
    median = float(np.median(arr))

    counts = Counter(np.round(arr, 4).tolist())
    max_freq = max(counts.values())
    modes = sorted(k for k, v in counts.items() if v == max_freq)

    q1, q3 = np.percentile(arr, [25, 75])
    std = float(np.std(arr, ddof=1)) if arr.size > 1 else 0.0
    var = float(np.var(arr, ddof=1)) if arr.size > 1 else 0.0
    mad_mean = float(np.mean(np.abs(arr - mean)))
    mad_median = float(np.median(np.abs(arr - median)))
    cv = (std / abs(mean)) if abs(mean) > 1e-12 else 0.0
    skew = float(stats.skew(arr, bias=False)) if arr.size > 2 and std > 0 else 0.0
    kurt = float(stats.kurtosis(arr, bias=False)) if arr.size > 3 and std > 0 else 0.0
    z_scores = ((arr - mean) / std).round(3).tolist() if std > 0 else [0.0] * len(arr)

    return {
        "n": int(arr.size),
        "mean": round(mean, 4),
        "weighted_mean": round(w_mean, 4),
        "median": round(median, 4),
        "mode": modes[0] if len(modes) == 1 else modes,
        "range": round(float(np.max(arr) - np.min(arr)), 4),
        "variance": round(var, 4),
        "std_dev": round(std, 4),
        "mad_mean": round(mad_mean, 4),
        "mad_median": round(mad_median, 4),
        "cv": round(cv, 4),
        "min": round(float(np.min(arr)), 4),
        "q1": round(float(q1), 4),
        "q3": round(float(q3), 4),
        "max": round(float(np.max(arr)), 4),
        "iqr": round(float(q3 - q1), 4),
        "skewness": round(skew, 4),
        "excess_kurtosis": round(kurt, 4),
        "z_scores": z_scores,
    }


def compute_kde(values: list[float] | np.ndarray, n_grid: int = 80) -> dict[str, list[float]]:
    """Compute Gaussian Kernel Density Estimate curve for smooth distribution plotting."""
    arr = np.asarray(values, dtype=float)
    kde = stats.gaussian_kde(arr)
    xs = np.linspace(float(np.min(arr)) - 1.0, float(np.max(arr)) + 1.0, n_grid)
    ys = kde(xs)
    return {
        "x": np.round(xs, 3).tolist(),
        "density": np.round(ys, 5).tolist(),
    }

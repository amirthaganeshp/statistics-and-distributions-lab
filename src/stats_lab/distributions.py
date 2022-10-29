"""Discrete PMFs and Continuous PDFs/CDFs across major probability distributions."""

from __future__ import annotations

from typing import Any

import numpy as np
from scipy import stats


def evaluate_discrete(name: str, params: dict[str, float]) -> dict[str, Any]:
    """Evaluate PMF, CDF, mean, and variance for a named discrete distribution."""
    key = name.lower()
    if key == "bernoulli":
        p = float(params.get("p", 0.5))
        ks = np.array([0, 1])
        dist = stats.bernoulli(p)
    elif key == "binomial":
        n = int(params.get("n", 12))
        p = float(params.get("p", 0.4))
        ks = np.arange(0, n + 1)
        dist = stats.binom(n, p)
    elif key == "geometric":
        p = float(params.get("p", 0.35))
        ks = np.arange(1, 16)
        dist = stats.geom(p)
    elif key == "poisson":
        lam = float(params.get("lambda", 4.0))
        ks = np.arange(0, max(16, int(lam * 3) + 4))
        dist = stats.poisson(lam)
    else:
        raise ValueError(f"Unknown discrete distribution: {name}")

    return {
        "name": key,
        "x": ks.tolist(),
        "pmf": np.round(dist.pmf(ks), 5).tolist(),
        "cdf": np.round(dist.cdf(ks), 5).tolist(),
        "mean": round(float(dist.mean()), 4),
        "variance": round(float(dist.var()), 4),
    }


def evaluate_continuous(
    name: str,
    params: dict[str, float],
    n_points: int = 120,
) -> dict[str, Any]:
    """Evaluate PDF, CDF, mean, and variance for a named continuous distribution."""
    key = name.lower()
    if key == "uniform":
        a = float(params.get("a", 0.0))
        b = float(params.get("b", 10.0))
        xs = np.linspace(a - 1.0, b + 1.0, n_points)
        dist = stats.uniform(loc=a, scale=b - a)
    elif key == "normal":
        mu = float(params.get("mu", 0.0))
        sigma = float(params.get("sigma", 1.0))
        xs = np.linspace(mu - 4 * sigma, mu + 4 * sigma, n_points)
        dist = stats.norm(loc=mu, scale=sigma)
    elif key == "exponential":
        lam = float(params.get("lambda", 1.0))
        xs = np.linspace(0.0, 6.0 / lam, n_points)
        dist = stats.expon(scale=1.0 / lam)
    elif key == "student_t":
        df = float(params.get("df", 5.0))
        xs = np.linspace(-5.0, 5.0, n_points)
        dist = stats.t(df=df)
    elif key == "chi2":
        df = float(params.get("df", 4.0))
        xs = np.linspace(0.05, max(15.0, df * 3.0), n_points)
        dist = stats.chi2(df=df)
    elif key == "beta":
        alpha = float(params.get("alpha", 2.0))
        beta = float(params.get("beta", 5.0))
        xs = np.linspace(0.005, 0.995, n_points)
        dist = stats.beta(alpha, beta)
    else:
        raise ValueError(f"Unknown continuous distribution: {name}")

    return {
        "name": key,
        "x": np.round(xs, 4).tolist(),
        "pdf": np.round(dist.pdf(xs), 5).tolist(),
        "cdf": np.round(dist.cdf(xs), 5).tolist(),
        "mean": round(float(dist.mean()), 4),
        "variance": round(float(dist.var()), 4) if np.isfinite(dist.var()) else None,
    }

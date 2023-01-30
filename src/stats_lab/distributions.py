"""Chapter III (The Nervous System): Combinatorics, Bayes, 12 Distributions, LLN & CLT."""

from __future__ import annotations

import math
from typing import Any

import numpy as np
from scipy import stats


def combinatorics(n: int, k: int) -> dict[str, int]:
    """Compute permutations P(n, k) and combinations C(n, k)."""
    if k < 0 or k > n:
        raise ValueError("Require 0 <= k <= n")
    return {
        "permutations": math.perm(n, k),
        "combinations": math.comb(n, k),
    }


def bayes_theorem_diagnostic(
    prevalence: float,
    sensitivity: float,
    false_positive_rate: float,
) -> dict[str, float]:
    """Compute Law of Total Probability P(Pos) and Bayes Posterior P(Disease | Pos)."""
    p_pos = prevalence * sensitivity + (1.0 - prevalence) * false_positive_rate
    posterior = (prevalence * sensitivity) / p_pos if p_pos > 0 else 0.0
    return {
        "p_positive": round(p_pos, 5),
        "p_disease_given_positive": round(posterior, 5),
    }


def evaluate_discrete(name: str, params: dict[str, float]) -> dict[str, Any]:
    """Evaluate PMF, CDF, E[X], and Var(X) for Discrete distributions."""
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
    elif key == "hypergeometric":
        M = int(params.get("M", 50))  # population size
        n_good = int(params.get("n_good", 20))  # success states in pop
        N = int(params.get("N", 10))  # draws without replacement
        ks = np.arange(max(0, N - (M - n_good)), min(n_good, N) + 1)
        dist = stats.hypergeom(M, n_good, N)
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
    """Evaluate PDF, CDF, E[X], and Var(X) for Continuous distributions."""
    key = name.lower()
    if key == "uniform":
        a = float(params.get("a", 0.0))
        b = float(params.get("b", 10.0))
        xs = np.linspace(a - 1.0, b + 1.0, n_points)
        dist = stats.uniform(loc=a, scale=b - a)
    elif key in {"normal", "standard_normal"}:
        mu = 0.0 if key == "standard_normal" else float(params.get("mu", 0.0))
        sigma = 1.0 if key == "standard_normal" else float(params.get("sigma", 1.0))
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
    elif key == "f_dist":
        dfn = float(params.get("dfn", 5.0))
        dfd = float(params.get("dfd", 10.0))
        xs = np.linspace(0.05, 5.0, n_points)
        dist = stats.f(dfn, dfd)
    elif key == "beta":
        alpha = float(params.get("alpha", 2.0))
        beta = float(params.get("beta", 5.0))
        xs = np.linspace(0.005, 0.995, n_points)
        dist = stats.beta(alpha, beta)
    elif key == "cauchy":
        x0 = float(params.get("x0", 0.0))
        gamma = float(params.get("gamma", 1.0))
        xs = np.linspace(x0 - 8.0 * gamma, x0 + 8.0 * gamma, n_points)
        dist = stats.cauchy(loc=x0, scale=gamma)
    else:
        raise ValueError(f"Unknown continuous distribution: {name}")

    has_mean = key != "cauchy" and np.isfinite(dist.mean())
    has_var = key != "cauchy" and np.isfinite(dist.var())
    return {
        "name": key,
        "x": np.round(xs, 4).tolist(),
        "pdf": np.round(dist.pdf(xs), 5).tolist(),
        "cdf": np.round(dist.cdf(xs), 5).tolist(),
        "mean": round(float(dist.mean()), 4) if has_mean else None,
        "variance": round(float(dist.var()), 4) if has_var else None,
    }


def simulate_lln(n_trials: int = 500, p: float = 0.5, seed: int = 42) -> dict[str, Any]:
    """Simulate Law of Large Numbers running mean convergence for Bernoulli(p)."""
    rng = np.random.default_rng(seed)
    flips = rng.binomial(1, p, size=n_trials)
    running_mean = np.cumsum(flips) / np.arange(1, n_trials + 1)
    return {
        "true_p": p,
        "n_trials": n_trials,
        "final_estimate": round(float(running_mean[-1]), 4),
        "running_mean": np.round(running_mean, 4).tolist(),
    }


def simulate_clt(
    source: str = "exponential",
    sample_size: int = 30,
    n_samples: int = 800,
    seed: int = 42,
    bins: int = 20,
) -> dict[str, Any]:
    """Demonstrate convergence of sample means toward Normal(mu, sigma / sqrt(n))."""
    rng = np.random.default_rng(seed)
    key = source.lower()
    if key == "exponential":
        raw = rng.exponential(scale=1.0, size=(n_samples, sample_size))
        pop_mean, pop_std = 1.0, 1.0
    elif key == "uniform":
        raw = rng.uniform(0.0, 10.0, size=(n_samples, sample_size))
        pop_mean, pop_std = 5.0, float(np.sqrt(100.0 / 12.0))
    elif key == "bimodal":
        mask = rng.random((n_samples, sample_size)) < 0.5
        raw = np.where(
            mask,
            rng.normal(-2.0, 0.6, (n_samples, sample_size)),
            rng.normal(2.0, 0.6, (n_samples, sample_size)),
        )
        pop_mean, pop_std = 0.0, float(np.sqrt(4.0 + 0.36))
    elif key == "cauchy":
        # CLT exception: Cauchy has undefined mean & infinite variance,
        # so sample means remain Cauchy(0, 1) regardless of n!
        raw = rng.standard_cauchy(size=(n_samples, sample_size))
        pop_mean, pop_std = None, None
    else:
        raise ValueError(f"Unknown CLT source population: {source}")

    means = np.mean(raw, axis=1)
    if key == "cauchy":
        clipped = np.clip(means, -10.0, 10.0)
        counts, edges = np.histogram(clipped, bins=bins)
        theo_se = None
    else:
        counts, edges = np.histogram(means, bins=bins)
        theo_se = pop_std / float(np.sqrt(sample_size))

    return {
        "source": key,
        "sample_size": sample_size,
        "n_samples": n_samples,
        "empirical_mean": round(float(np.mean(means)), 4),
        "empirical_se": round(float(np.std(means, ddof=1)), 4),
        "theoretical_mean": round(pop_mean, 4) if pop_mean is not None else None,
        "theoretical_se": round(theo_se, 4) if theo_se is not None else None,
        "histogram": [
            {
                "x0": round(float(edges[i]), 3),
                "x1": round(float(edges[i + 1]), 3),
                "count": int(counts[i]),
            }
            for i in range(len(counts))
        ],
    }

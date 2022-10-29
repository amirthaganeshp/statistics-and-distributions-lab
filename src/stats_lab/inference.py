"""Central Limit Theorem simulator, hypothesis tests, and Bayesian beta-binomial updates."""

from __future__ import annotations

from typing import Any

import numpy as np
from scipy import stats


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
    else:
        raise ValueError(f"Unknown CLT source population: {source}")

    means = np.mean(raw, axis=1)
    counts, edges = np.histogram(means, bins=bins)
    theo_se = pop_std / float(np.sqrt(sample_size))

    return {
        "source": key,
        "sample_size": sample_size,
        "n_samples": n_samples,
        "empirical_mean": round(float(np.mean(means)), 4),
        "empirical_se": round(float(np.std(means, ddof=1)), 4),
        "theoretical_mean": round(pop_mean, 4),
        "theoretical_se": round(theo_se, 4),
        "histogram": [
            {
                "x0": round(float(edges[i]), 3),
                "x1": round(float(edges[i + 1]), 3),
                "count": int(counts[i]),
            }
            for i in range(len(counts))
        ],
    }


def two_proportion_z_test(
    conv_a: int,
    total_a: int,
    conv_b: int,
    total_b: int,
    alpha: float = 0.05,
) -> dict[str, Any]:
    """Two-sided pooled z-test for A/B conversion rates."""
    p_a = conv_a / total_a
    p_b = conv_b / total_b
    pooled = (conv_a + conv_b) / (total_a + total_b)
    se = float(np.sqrt(pooled * (1.0 - pooled) * (1.0 / total_a + 1.0 / total_b)))
    z_stat = (p_b - p_a) / se if se > 0 else 0.0
    p_val = float(2.0 * (1.0 - stats.norm.cdf(abs(z_stat))))

    return {
        "rate_a": round(p_a, 4),
        "rate_b": round(p_b, 4),
        "lift_abs": round(p_b - p_a, 4),
        "z_stat": round(z_stat, 4),
        "p_value": round(p_val, 5),
        "reject_null": bool(p_val < alpha),
    }


def bayes_update_bernoulli(
    prior_alpha: float,
    prior_beta: float,
    successes: int,
    trials: int,
) -> dict[str, Any]:
    """Conjugate Beta-Binomial Bayesian update from prior to posterior."""
    post_a = prior_alpha + successes
    post_b = prior_beta + (trials - successes)
    prior_mean = prior_alpha / (prior_alpha + prior_beta)
    post_mean = post_a / (post_a + post_b)
    ci_low, ci_high = stats.beta(post_a, post_b).ppf([0.025, 0.975])
    return {
        "prior_alpha": prior_alpha,
        "prior_beta": prior_beta,
        "posterior_alpha": post_a,
        "posterior_beta": post_b,
        "prior_mean": round(prior_mean, 4),
        "posterior_mean": round(post_mean, 4),
        "credible_interval_95": [round(float(ci_low), 4), round(float(ci_high), 4)],
    }

"""Chapter IV (The Muscles): MLE, Confidence Intervals, Power, Parametric & Non-Parametric Tests."""

from __future__ import annotations

from typing import Any

import numpy as np
from scipy import stats


def mle_normal(values: list[float] | np.ndarray) -> dict[str, float]:
    """Closed-form Maximum Likelihood Estimates (mu_hat, sigma_hat) for Normal data."""
    arr = np.asarray(values, dtype=float)
    mu_hat = float(np.mean(arr))
    sigma_hat = float(np.sqrt(np.mean((arr - mu_hat) ** 2)))
    return {"mu_mle": round(mu_hat, 4), "sigma_mle": round(sigma_hat, 4)}


def statistical_power_z(
    effect_size: float = 0.4,
    n_per_group: int = 64,
    alpha: float = 0.05,
) -> dict[str, float]:
    """Compute Type II error (beta) and Power (1 - beta) for a two-sample z-test."""
    z_crit = float(stats.norm.ppf(1.0 - alpha / 2.0))
    ncp = effect_size * float(np.sqrt(n_per_group / 2.0))
    beta = float(stats.norm.cdf(z_crit - ncp) - stats.norm.cdf(-z_crit - ncp))
    return {
        "alpha": alpha,
        "beta": round(beta, 4),
        "power": round(1.0 - beta, 4),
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


def run_parametric_and_nonparametric_suite(
    group_a: list[float],
    group_b: list[float],
    group_c: list[float],
    contingency_2x2: list[list[int]],
    seed: int = 42,
) -> dict[str, Any]:
    """Run t-test, ANOVA, Chi-Square, Fisher Exact, Mann-Whitney U, Kruskal-Wallis & Permutation."""
    t_stat, t_p = stats.ttest_ind(group_a, group_b, equal_var=False)
    f_stat, anova_p = stats.f_oneway(group_a, group_b, group_c)
    chi2_stat, chi2_p, _, _ = stats.chi2_contingency(contingency_2x2)
    _, fisher_p = stats.fisher_exact(contingency_2x2)
    u_stat, mw_p = stats.mannwhitneyu(group_a, group_b, alternative="two-sided")
    h_stat, kw_p = stats.kruskal(group_a, group_b, group_c)

    # Permutation test on difference in means (group_b - group_a)
    rng = np.random.default_rng(seed)
    obs_diff = float(np.mean(group_b) - np.mean(group_a))
    combined = np.concatenate([group_a, group_b])
    n_a = len(group_a)
    hits = 0
    n_perm = 1000
    for _ in range(n_perm):
        perm = rng.permutation(combined)
        diff = float(np.mean(perm[n_a:]) - np.mean(perm[:n_a]))
        if abs(diff) >= abs(obs_diff):
            hits += 1

    return {
        "welch_t_p": round(float(t_p), 5),
        "anova_f": round(float(f_stat), 4),
        "anova_p": round(float(anova_p), 5),
        "chi2_p": round(float(chi2_p), 5),
        "fisher_exact_p": round(float(fisher_p), 5),
        "mann_whitney_u": round(float(u_stat), 2),
        "mann_whitney_p": round(float(mw_p), 5),
        "kruskal_h": round(float(h_stat), 4),
        "kruskal_p": round(float(kw_p), 5),
        "permutation_p": round(hits / n_perm, 4),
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

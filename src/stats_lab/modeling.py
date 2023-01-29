"""Chapter V (The Brain): OLS, Ridge, Logistic, MCMC, PCA, DiD Causal Inference & Kaplan-Meier."""

from __future__ import annotations

from typing import Any

import numpy as np


def ols_and_ridge_regression(
    X: np.ndarray,
    y: np.ndarray,
    ridge_alpha: float = 5.0,
) -> dict[str, Any]:
    """Fit Multiple OLS and Ridge (L2) regression and compute R^2 + AIC."""
    X_arr = np.asarray(X, dtype=float)
    y_arr = np.asarray(y, dtype=float)
    n, p = X_arr.shape
    X_design = np.column_stack([np.ones(n), X_arr])

    beta_ols, _, _, _ = np.linalg.lstsq(X_design, y_arr, rcond=None)
    pred_ols = X_design @ beta_ols
    resid = y_arr - pred_ols
    rss = float(np.sum(resid * resid))
    tss = float(np.sum((y_arr - np.mean(y_arr)) ** 2))
    r2 = 1.0 - (rss / tss) if tss > 0 else 0.0
    aic = n * float(np.log(max(rss / n, 1e-12))) + 2 * (p + 1)

    eye = np.eye(p + 1)
    eye[0, 0] = 0.0
    beta_ridge = np.linalg.solve(X_design.T @ X_design + ridge_alpha * eye, X_design.T @ y_arr)

    return {
        "ols_coefficients": np.round(beta_ols, 4).tolist(),
        "ridge_coefficients": np.round(beta_ridge, 4).tolist(),
        "r2": round(r2, 4),
        "aic": round(aic, 2),
    }


def mcmc_metropolis_normal(
    observed_mean: float = 0.62,
    n_obs: int = 40,
    n_steps: int = 1200,
    seed: int = 42,
) -> dict[str, Any]:
    """Simple Metropolis-Hastings MCMC sampler for Beta-Binomial posterior mean."""
    rng = np.random.default_rng(seed)
    successes = int(round(observed_mean * n_obs))
    failures = n_obs - successes

    def log_post(theta: float) -> float:
        if theta <= 0.001 or theta >= 0.999:
            return -np.inf
        # Beta(2, 2) prior + Binomial log-likelihood
        return (2 - 1 + successes) * float(np.log(theta)) + (
            2 - 1 + failures
        ) * float(np.log(1.0 - theta))

    samples = np.zeros(n_steps, dtype=float)
    cur = 0.5
    cur_lp = log_post(cur)
    accepted = 0
    for i in range(n_steps):
        prop = cur + float(rng.normal(0.0, 0.08))
        prop_lp = log_post(prop)
        if np.log(rng.random()) < (prop_lp - cur_lp):
            cur, cur_lp = prop, prop_lp
            accepted += 1
        samples[i] = cur

    burn = samples[200:]
    return {
        "acceptance_rate": round(accepted / n_steps, 3),
        "posterior_mean": round(float(np.mean(burn)), 4),
        "credible_interval_95": [
            round(float(np.percentile(burn, 2.5)), 4),
            round(float(np.percentile(burn, 97.5)), 4),
        ],
    }


def difference_in_differences(
    control_pre: float,
    control_post: float,
    treated_pre: float,
    treated_post: float,
) -> dict[str, float]:
    """Compute causal Difference-in-Differences (DiD) treatment effect."""
    ctrl_diff = control_post - control_pre
    trt_diff = treated_post - treated_pre
    did = trt_diff - ctrl_diff
    return {
        "control_change": round(ctrl_diff, 3),
        "treated_change": round(trt_diff, 3),
        "did_effect": round(did, 3),
    }


def kaplan_meier_curve(times: list[float], events: list[int]) -> list[dict[str, float]]:
    """Compute Kaplan-Meier step survival function S(t) handling censored observations."""
    order = np.argsort(times)
    t_sorted = np.asarray(times, dtype=float)[order]
    e_sorted = np.asarray(events, dtype=int)[order]

    at_risk = len(t_sorted)
    survival = 1.0
    curve: list[dict[str, float]] = [{"time": 0.0, "survival": 1.0}]

    i = 0
    while i < len(t_sorted):
        cur_t = float(t_sorted[i])
        d_i = 0
        c_i = 0
        while i < len(t_sorted) and t_sorted[i] == cur_t:
            if e_sorted[i] == 1:
                d_i += 1
            else:
                c_i += 1
            i += 1
        if d_i > 0:
            survival *= 1.0 - (d_i / at_risk)
            curve.append({"time": cur_t, "survival": round(survival, 4)})
        at_risk -= d_i + c_i
    return curve

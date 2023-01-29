"""Chapter I (The Skeleton): Data taxonomy, sampling methods, and Simpson's Paradox."""

from __future__ import annotations

from typing import Any

import numpy as np


def compare_sampling_methods(
    population_size: int = 1200,
    sample_size: int = 120,
    seed: int = 42,
) -> dict[str, Any]:
    """Compare Simple Random, Stratified, Systematic, and Convenience sampling bias."""
    rng = np.random.default_rng(seed)

    # Population with 3 strata (Junior, Mid, Senior) having distinct mean values
    n_per = population_size // 3
    strata = np.array([0] * n_per + [1] * n_per + [2] * n_per)
    values = np.concatenate(
        [
            rng.normal(50.0, 5.0, n_per),
            rng.normal(75.0, 5.0, n_per),
            rng.normal(100.0, 5.0, n_per),
        ]
    )
    true_mean = float(np.mean(values))

    srs_idx = rng.choice(len(values), size=sample_size, replace=False)

    strat_idx = np.concatenate(
        [
            rng.choice(np.where(strata == s)[0], size=sample_size // 3, replace=False)
            for s in (0, 1, 2)
        ]
    )

    step = max(1, len(values) // sample_size)
    start = int(rng.integers(0, step))
    sys_idx = np.arange(start, len(values), step)[:sample_size]

    # Convenience sample over-represents first stratum (Junior) -> strong selection bias
    conv_idx = np.arange(0, sample_size)

    return {
        "true_population_mean": round(true_mean, 3),
        "simple_random_mean": round(float(np.mean(values[srs_idx])), 3),
        "stratified_mean": round(float(np.mean(values[strat_idx])), 3),
        "systematic_mean": round(float(np.mean(values[sys_idx])), 3),
        "convenience_biased_mean": round(float(np.mean(values[conv_idx])), 3),
    }


def simpsons_paradox_demo() -> dict[str, Any]:
    """Classic Simpson's Paradox contingency counts (aggregate reverses subgroup rates)."""
    # Treatment B has higher recovery in BOTH Mild AND Severe subgroups,
    # yet lower overall recovery because B is mostly assigned to Severe cases.
    subgroups = {
        "Mild": {
            "A": {"recovered": 81, "total": 90},   # 90.0%
            "B": {"recovered": 19, "total": 20},   # 95.0%
        },
        "Severe": {
            "A": {"recovered": 2, "total": 10},    # 20.0%
            "B": {"recovered": 24, "total": 80},   # 30.0%
        },
    }
    agg = {
        trt: {
            "recovered": sum(subgroups[g][trt]["recovered"] for g in subgroups),
            "total": sum(subgroups[g][trt]["total"] for g in subgroups),
        }
        for trt in ("A", "B")
    }
    return {
        "mild_rate_a": round(
            subgroups["Mild"]["A"]["recovered"] / subgroups["Mild"]["A"]["total"], 4
        ),
        "mild_rate_b": round(
            subgroups["Mild"]["B"]["recovered"] / subgroups["Mild"]["B"]["total"], 4
        ),
        "severe_rate_a": round(
            subgroups["Severe"]["A"]["recovered"] / subgroups["Severe"]["A"]["total"], 4
        ),
        "severe_rate_b": round(
            subgroups["Severe"]["B"]["recovered"] / subgroups["Severe"]["B"]["total"], 4
        ),
        "overall_rate_a": round(agg["A"]["recovered"] / agg["A"]["total"], 4),
        "overall_rate_b": round(agg["B"]["recovered"] / agg["B"]["total"], 4),
    }

"""Tests covering Chapters I-V: Foundations, Descriptive, Probability, Inference & Modeling."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pytest

from stats_lab.cli import main
from stats_lab.descriptive import compute_kde, describe_sample
from stats_lab.distributions import (
    bayes_theorem_diagnostic,
    combinatorics,
    evaluate_continuous,
    evaluate_discrete,
    simulate_clt,
    simulate_lln,
)
from stats_lab.foundations import compare_sampling_methods, simpsons_paradox_demo
from stats_lab.inference import (
    bayes_update_bernoulli,
    mle_normal,
    run_parametric_and_nonparametric_suite,
    statistical_power_z,
    two_proportion_z_test,
)
from stats_lab.modeling import (
    difference_in_differences,
    kaplan_meier_curve,
    mcmc_metropolis_normal,
    ols_and_ridge_regression,
)


def test_chapter1_foundations_and_simpsons_paradox() -> None:
    samp = compare_sampling_methods()
    assert abs(samp["stratified_mean"] - samp["true_population_mean"]) < 3.0
    assert samp["convenience_biased_mean"] < samp["true_population_mean"] - 15.0

    sp = simpsons_paradox_demo()
    assert sp["mild_rate_b"] > sp["mild_rate_a"]
    assert sp["severe_rate_b"] > sp["severe_rate_a"]
    assert sp["overall_rate_b"] < sp["overall_rate_a"]


def test_chapter2_descriptive_cv_kurtosis_and_kde() -> None:
    stats_out = describe_sample([42, 45, 46, 48, 48, 50, 51, 52, 54], weights=None)
    assert stats_out["mode"] == 48.0
    assert stats_out["mad_mean"] > 0.0
    assert stats_out["mad_median"] == 3.0
    assert stats_out["cv"] > 0.0
    assert len(stats_out["z_scores"]) == 9

    kde = compute_kde([10, 12, 12, 13, 15, 18, 20])
    assert len(kde["x"]) == 80
    assert max(kde["density"]) > 0.0


def test_chapter3_combinatorics_bayes_all_distributions_lln_clt() -> None:
    c = combinatorics(10, 3)
    assert c == {"permutations": 720, "combinations": 120}

    b = bayes_theorem_diagnostic(0.02, 0.95, 0.05)
    assert 0.25 < b["p_disease_given_positive"] < 0.32

    hg = evaluate_discrete("hypergeometric", {"M": 50, "n_good": 20, "N": 10})
    assert sum(hg["pmf"]) == pytest.approx(1.0, abs=1e-3)
    assert hg["mean"] == 4.0

    f_d = evaluate_continuous("f_dist", {"dfn": 5, "dfd": 10})
    assert f_d["mean"] == pytest.approx(1.25, abs=0.05)

    cauchy = evaluate_continuous("cauchy", {"x0": 0.0, "gamma": 1.0})
    assert cauchy["mean"] is None and cauchy["variance"] is None

    cauchy_clt = simulate_clt("cauchy", sample_size=50, n_samples=200)
    assert cauchy_clt["theoretical_mean"] is None

    lln = simulate_lln(500, p=0.5)
    assert abs(lln["final_estimate"] - 0.5) < 0.08

    clt_n36 = simulate_clt("exponential", sample_size=36, n_samples=500)
    assert abs(clt_n36["empirical_se"] - clt_n36["theoretical_se"]) < 0.05


def test_chapter4_mle_power_and_tests_suite() -> None:
    mle = mle_normal([10, 12, 14, 16])
    assert mle["mu_mle"] == 13.0

    pwr = statistical_power_z(0.5, 64, 0.05)
    assert pwr["power"] > 0.75

    ab = two_proportion_z_test(120, 1000, 165, 1000)
    assert ab["reject_null"] is True

    suite = run_parametric_and_nonparametric_suite(
        [10, 11, 9, 10, 11],
        [15, 16, 14, 15, 17],
        [12, 13, 11, 12, 13],
        [[30, 10], [10, 30]],
    )
    assert suite["welch_t_p"] < 0.01
    assert suite["anova_p"] < 0.01
    assert suite["chi2_p"] < 0.01
    assert suite["mann_whitney_p"] < 0.05
    assert suite["kruskal_p"] < 0.05
    assert suite["permutation_p"] < 0.05

    assert bayes_update_bernoulli(2.0, 8.0, 30, 100)["posterior_alpha"] == 32.0


def test_chapter5_modeling_mcmc_did_and_kaplan_meier(tmp_path: Path) -> None:
    rng = np.random.default_rng(7)
    X = rng.normal(0.0, 1.0, size=(60, 2))
    y = 2.0 + 3.0 * X[:, 0] - 1.5 * X[:, 1] + rng.normal(0.0, 0.3, 60)
    reg = ols_and_ridge_regression(X, y, ridge_alpha=10.0)
    assert reg["r2"] > 0.90
    assert abs(reg["ridge_coefficients"][1]) < abs(reg["ols_coefficients"][1])

    mcmc = mcmc_metropolis_normal(0.6, 50)
    assert 0.45 < mcmc["posterior_mean"] < 0.75

    did = difference_in_differences(20.0, 23.0, 22.0, 31.0)
    assert did["did_effect"] == 6.0

    km = kaplan_meier_curve([2, 4, 6, 8], [1, 0, 1, 1])
    assert km[0]["survival"] == 1.0 and km[-1]["survival"] == 0.0

    out_json = tmp_path / "dashboard.json"
    assert main(["summary"]) == 0
    assert main(["export-dashboard", "--out", str(out_json)]) == 0
    payload = json.loads(out_json.read_text(encoding="utf-8"))
    expected_keys = {"foundations", "descriptive", "probability", "inference", "modeling"}
    assert set(payload.keys()) == expected_keys

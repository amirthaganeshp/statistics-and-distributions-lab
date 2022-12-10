"""Tests for descriptive stats, discrete/continuous distributions, CLT, and inference."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from stats_lab.cli import main
from stats_lab.descriptive import describe_sample
from stats_lab.distributions import evaluate_continuous, evaluate_discrete
from stats_lab.inference import (
    bayes_update_bernoulli,
    simulate_clt,
    two_proportion_z_test,
)


def test_descriptive_stats_and_outlier_pull() -> None:
    clean = describe_sample([42, 45, 46, 48, 48, 50, 51, 52, 54])
    assert clean["mode"] == 48.0
    assert clean["median"] == 48.0

    with_outlier = describe_sample([42, 45, 46, 48, 48, 50, 51, 52, 54, 150])
    assert with_outlier["mean"] > clean["mean"] + 8.0
    assert with_outlier["median"] == 49.0
    assert with_outlier["skewness"] > 2.0


def test_discrete_and_continuous_distributions() -> None:
    binom = evaluate_discrete("binomial", {"n": 10, "p": 0.5})
    assert sum(binom["pmf"]) == pytest.approx(1.0, abs=1e-3)
    assert binom["mean"] == 5.0

    poiss = evaluate_discrete("poisson", {"lambda": 4.0})
    assert poiss["mean"] == 4.0

    norm = evaluate_continuous("normal", {"mu": 0.0, "sigma": 1.0})
    assert norm["mean"] == 0.0
    assert norm["variance"] == 1.0

    beta = evaluate_continuous("beta", {"alpha": 2.0, "beta": 6.0})
    assert beta["mean"] == 0.25


def test_clt_shrinks_standard_error_and_inference_works() -> None:
    clt_n4 = simulate_clt("exponential", sample_size=4, n_samples=500)
    clt_n36 = simulate_clt("exponential", sample_size=36, n_samples=500)
    assert clt_n36["empirical_se"] < clt_n4["empirical_se"] * 0.5

    ab = two_proportion_z_test(120, 1000, 165, 1000)
    assert ab["reject_null"] is True
    assert ab["p_value"] < 0.01

    bayes = bayes_update_bernoulli(2.0, 8.0, 30, 100)
    assert bayes["posterior_alpha"] == 32.0
    assert bayes["posterior_beta"] == 78.0


def test_cli_export_dashboard(tmp_path: Path) -> None:
    out_json = tmp_path / "dashboard.json"
    assert main(["export-dashboard", "--out", str(out_json)]) == 0
    payload = json.loads(out_json.read_text(encoding="utf-8"))
    assert "normal" in payload["continuous"]
    assert "poisson" in payload["discrete"]

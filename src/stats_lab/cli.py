"""CLI for statistics summaries across Chapters I-V and dashboard export."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np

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


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="stats-lab")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("summary", help="Print Chapters I-V statistical summary.")
    exp = sub.add_parser("export-dashboard", help="Export JSON for docs/ explorer.")
    exp.add_argument("--out", type=Path, default=Path("docs/data/dashboard.json"))
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    base_sample = [42, 45, 46, 48, 48, 50, 51, 52, 54]
    rng = np.random.default_rng(42)
    X_reg = rng.normal(0.0, 1.0, size=(80, 2))
    y_reg = 3.0 + 2.2 * X_reg[:, 0] - 1.1 * X_reg[:, 1] + rng.normal(0.0, 0.5, 80)

    suite = run_parametric_and_nonparametric_suite(
        [10.2, 11.4, 9.8, 10.5, 11.1, 10.0],
        [13.1, 12.6, 14.0, 12.9, 13.5, 13.8],
        [11.8, 12.0, 11.2, 12.4, 11.5, 12.1],
        [[30, 10], [18, 22]],
    )
    km = kaplan_meier_curve(
        [2, 4, 5, 7, 9, 11, 12, 15, 18, 20],
        [1, 1, 0, 1, 1, 0, 1, 0, 1, 0],
    )

    if args.command == "summary":
        print(
            json.dumps(
                {
                    "sampling": compare_sampling_methods(),
                    "simpsons_paradox": simpsons_paradox_demo(),
                    "descriptive": describe_sample(base_sample),
                    "combinatorics_10c3": combinatorics(10, 3),
                    "bayes_medical": bayes_theorem_diagnostic(0.02, 0.95, 0.05),
                    "power_z": statistical_power_z(0.5, 64),
                    "tests_suite": suite,
                    "ols_ridge": ols_and_ridge_regression(X_reg, y_reg),
                    "mcmc": mcmc_metropolis_normal(),
                    "did": difference_in_differences(20.0, 24.0, 22.0, 33.0),
                    "kaplan_meier_points": len(km),
                },
                indent=2,
            )
        )
        return 0

    if args.command == "export-dashboard":
        kde_vals = rng.normal(50.0, 6.0, 120).tolist()
        payload = {
            "foundations": {
                "sampling": compare_sampling_methods(),
                "simpsons_paradox": simpsons_paradox_demo(),
            },
            "descriptive": {
                "clean": describe_sample(base_sample),
                "kde": compute_kde(kde_vals),
            },
            "probability": {
                "lln": simulate_lln(n_trials=250, p=0.5),
                "clt": simulate_clt("exponential", sample_size=30),
                "hypergeom": evaluate_discrete("hypergeometric", {"M": 50, "n_good": 20, "N": 10}),
                "f_dist": evaluate_continuous("f_dist", {"dfn": 5, "dfd": 10}),
            },
            "inference": {
                "mle": mle_normal(base_sample),
                "power": statistical_power_z(0.5, 64),
                "ab_test": two_proportion_z_test(120, 1000, 158, 1000),
                "tests_suite": suite,
            },
            "modeling": {
                "ols_ridge": ols_and_ridge_regression(X_reg, y_reg),
                "mcmc": mcmc_metropolis_normal(),
                "did": difference_in_differences(20.0, 24.0, 22.0, 33.0),
                "kaplan_meier": km,
            },
        }
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        print(f"Wrote dashboard data to {args.out}")
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())

"""CLI for statistics summaries and interactive dashboard JSON export."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from stats_lab.descriptive import describe_sample
from stats_lab.distributions import evaluate_continuous, evaluate_discrete
from stats_lab.inference import (
    bayes_update_bernoulli,
    simulate_clt,
    two_proportion_z_test,
)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="stats-lab")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("summary", help="Print sample descriptive stats & CLT summary.")
    exp = sub.add_parser("export-dashboard", help="Export JSON for docs/ explorer.")
    exp.add_argument("--out", type=Path, default=Path("docs/data/dashboard.json"))
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    base_sample = [42, 45, 46, 48, 48, 50, 51, 52, 54]
    outlier_sample = [*base_sample, 135]

    if args.command == "summary":
        print(
            json.dumps(
                {
                    "clean_sample": describe_sample(base_sample),
                    "with_outlier": describe_sample(outlier_sample),
                    "clt_exp_n30": simulate_clt("exponential", sample_size=30),
                    "ab_test": two_proportion_z_test(120, 1000, 158, 1000),
                    "bayes_update": bayes_update_bernoulli(2.0, 8.0, 28, 100),
                },
                indent=2,
            )
        )
        return 0

    if args.command == "export-dashboard":
        payload = {
            "descriptive": {
                "clean": describe_sample(base_sample),
                "with_outlier": describe_sample(outlier_sample),
            },
            "discrete": {
                "bernoulli": evaluate_discrete("bernoulli", {"p": 0.65}),
                "binomial": evaluate_discrete("binomial", {"n": 14, "p": 0.4}),
                "geometric": evaluate_discrete("geometric", {"p": 0.35}),
                "poisson": evaluate_discrete("poisson", {"lambda": 4.5}),
            },
            "continuous": {
                "normal": evaluate_continuous("normal", {"mu": 0.0, "sigma": 1.0}),
                "uniform": evaluate_continuous("uniform", {"a": 2.0, "b": 8.0}),
                "exponential": evaluate_continuous("exponential", {"lambda": 1.0}),
                "student_t": evaluate_continuous("student_t", {"df": 3.0}),
                "chi2": evaluate_continuous("chi2", {"df": 4.0}),
                "beta": evaluate_continuous("beta", {"alpha": 2.0, "beta": 5.0}),
            },
            "clt_presets": {
                "n1": simulate_clt("exponential", sample_size=1, n_samples=800),
                "n5": simulate_clt("exponential", sample_size=5, n_samples=800),
                "n30": simulate_clt("exponential", sample_size=30, n_samples=800),
            },
            "ab_test": two_proportion_z_test(120, 1000, 158, 1000),
            "bayes": bayes_update_bernoulli(2.0, 8.0, 28, 100),
        }
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        print(f"Wrote dashboard data to {args.out}")
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())

"""Visual fundamentals of statistics & probability distributions across Chapters I-V."""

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

__all__ = [
    "bayes_theorem_diagnostic",
    "bayes_update_bernoulli",
    "combinatorics",
    "compare_sampling_methods",
    "compute_kde",
    "describe_sample",
    "difference_in_differences",
    "evaluate_continuous",
    "evaluate_discrete",
    "kaplan_meier_curve",
    "mcmc_metropolis_normal",
    "mle_normal",
    "ols_and_ridge_regression",
    "run_parametric_and_nonparametric_suite",
    "simpsons_paradox_demo",
    "simulate_clt",
    "simulate_lln",
    "statistical_power_z",
    "two_proportion_z_test",
]

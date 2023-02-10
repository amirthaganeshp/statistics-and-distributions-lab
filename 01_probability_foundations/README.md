# 01 · Probability Foundations (Model → Data)

Probability builds deductive mathematical rules starting from known model assumptions to predict the likelihood of sample outcomes.

## Contents in This Folder

1. **[01_basic_probability_and_venn.md](01_basic_probability_and_venn.md)** — Sample spaces (`Ω`), events, Kolmogorov axioms, complement rule, addition rule (Venn inclusion–exclusion), mutually exclusive vs independent events, multiplication rule, and Monte Carlo checks with `numpy`.
2. **[02_conditional_probability_and_bayes.md](02_conditional_probability_and_bayes.md)** — Conditional probability `P(A | B)`, Law of Total Probability, Bayes' Theorem (`Prior → Likelihood → Posterior`), false-positive paradox in rare diseases & spam filtering, and iterative Bayesian updating.
3. **[03_counting_permutations_combinations.md](03_counting_permutations_combinations.md)** — Multiplication principle, factorials, permutations `P(n, r)` (with/without repetition), combinations `C(n, r)`, multinomial partitions, and `scipy.special.perm` / `comb`.
4. **[04_random_variables_expectation_covariance.md](04_random_variables_expectation_covariance.md)** — Discrete PMFs, Continuous PDFs, CDFs `F(x)`, Quantiles (`PPF`), Expected Value `E[X]`, Variance `Var(X)`, Covariance `Cov(X, Y)`, Joint/Marginal Distributions, Markov & Chebyshev Inequalities, Total Variance (`EVE`), and `scipy.stats`.

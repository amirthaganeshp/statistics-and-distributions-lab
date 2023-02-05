# Statistics & Distributions Visual Lab

Comprehensive, visually explained fundamentals of **Statistics, Probability Distributions, Statistical Inference, and Statistical Modeling**, structured across five progressive chapters:

**Live Interactive 5-Chapter Visual Lab:** https://amirthaganeshp.github.io/statistics-and-distributions-lab/

| Chapter | Focus | Guide & Implementation |
|---|---|---|
| **I. The Skeleton** | Data Taxonomy (`Nominal/Ordinal/Binary`, `Discrete/Interval/Ratio`), Sampling Methods (`SRS/Stratified/Systematic/Convenience`), RCTs, Simpson's Paradox | [01_skeleton_foundations](01_skeleton_foundations/README.md), [foundations.py](src/stats_lab/foundations.py) |
| **II. The Organs** | Central Tendency (Mean, Weighted Mean, Median, Mode), Dispersion (`s²`, `s`, `IQR`, `CV`), Z-Scores, Skewness, Excess Kurtosis, KDE & Boxplots | [02_organs_descriptive_eda](02_organs_descriptive_eda/README.md), [descriptive.py](src/stats_lab/descriptive.py) |
| **III. The Nervous System** | Combinatorics, Bayes' Theorem, All **14** Distributions (Bernoulli, Binomial, Geometric, Poisson, Hypergeometric; Uniform, Normal, Z, Exponential, Student-t, χ², F, Beta, Cauchy CLT exception), LLN & CLT | [03_nervous_system_probability](03_nervous_system_probability/README.md), [distributions.py](src/stats_lab/distributions.py) |
| **IV. The Muscles** | MLE, Confidence Intervals, Type I (`α`) vs Type II (`β`) & Power (`1-β`), t-tests, Z-test, ANOVA, Chi-Square, Fisher Exact, Mann-Whitney U, Kruskal-Wallis, Bootstrap & Permutation | [04_muscles_inference](04_muscles_inference/README.md), [inference.py](src/stats_lab/inference.py) |
| **V. The Brain** | Multiple OLS & Ridge (`L₂`), AIC/BIC, Bayesian MCMC (Metropolis-Hastings), Causal Inference (Difference-in-Differences), Survival Analysis (Kaplan-Meier) | [05_brain_modeling_advanced](05_brain_modeling_advanced/README.md), [modeling.py](src/stats_lab/modeling.py) |

## Long-Form Study Guides (`scipy.stats` & `numpy` Code + Math)

| Guide Folder | Topics Covered |
|---|---|
| [01_probability_foundations](01_probability_foundations/README.md) | Basic probability rules, Venn inclusion-exclusion, Independent vs Mutually Exclusive, Bayes' Theorem, Permutations/Combinations (`scipy.special`), Random Variables & `E[X]` |
| [02_descriptive_and_study_design](02_descriptive_and_study_design/README.md) | Data measurement scales, Sampling & Simpson's Paradox, Mean/Median/Mode, Variance/SD/MAD, Skewness, Excess Kurtosis & SD vs MAD Control Limits |
| [03_probability_distributions_and_clt](03_probability_distributions_and_clt/README.md) | All 14 Discrete & Continuous distributions (`scipy.stats`), real-life applications, LLN & CLT up to `n=10,000` (+ Cauchy exception) |
| [04_statistical_inference_tests](04_statistical_inference_tests/README.md) | Confidence intervals (`z` & `t`), Spam Type I/II/Power, `t`-tests, Chi-Square (`chisquare`, `chi2_contingency`), One-Way ANOVA (`f_oneway`), Non-Parametric tests |
| [05_bivariate_correlation_and_regression](05_bivariate_correlation_and_regression/README.md) | Pearson `r`, Spearman `ρ`, OLS (`linregress`), `R²`, Residual Diagnostics, GLMs, Regularization & Bayesian priors |

## Quickstart

```bash
uv sync
uv run ruff check .
uv run pytest -v
uv run stats-lab summary
```

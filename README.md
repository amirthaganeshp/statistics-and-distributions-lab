# Statistics, Probability & Distributions Visual Lab

Dual-track visual curriculum & runnable Python reference (`scipy.stats`, `numpy`, `statsmodels`, `scikit-learn`) spanning **Probability (`Model → Data`)**, **Descriptive & Study Design (`Data → Model`)**, **The Bridge (`LLN`, `Sampling Distributions`, `CLT`)**, **Inference (`Confidence Intervals`, `Type I/II`, `t/Z Tests`, `ANOVA`, `Chi-Square`)**, and **Correlation & Modeling**.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/statistics-and-distributions-lab/

---

## Topic Guides (Long-Form Markdown + `scipy.stats` & `numpy` Snippets)

| Folder | Focus | Key Guides Inside |
|---|---|---|
| [`00_stats_anatomy_and_basics/`](00_stats_anatomy_and_basics/README.md) | Dual-Track Map & Setup | Probability vs Statistics architecture + `scipy`/`numpy`/`statsmodels` setup |
| [`01_probability_foundations/`](01_probability_foundations/README.md) | Probability (`Model → Data`) | [`01_basic_probability_and_venn.md`](01_probability_foundations/01_basic_probability_and_venn.md), [`02_conditional_probability_and_bayes.md`](01_probability_foundations/02_conditional_probability_and_bayes.md), [`03_counting_permutations_combinations.md`](01_probability_foundations/03_counting_permutations_combinations.md), [`04_random_variables_expectation_covariance.md`](01_probability_foundations/04_random_variables_expectation_covariance.md) |
| [`02_descriptive_and_study_design/`](02_descriptive_and_study_design/README.md) | Descriptive & Study Design | [`01_data_taxonomy_and_sampling.md`](02_descriptive_and_study_design/01_data_taxonomy_and_sampling.md), [`02_mean_median_mode_central_tendency.md`](02_descriptive_and_study_design/02_mean_median_mode_central_tendency.md), [`03_dispersion_sd_mad_skew_kurtosis_kde.md`](02_descriptive_and_study_design/03_dispersion_sd_mad_skew_kurtosis_kde.md) |
| [`03_probability_distributions_and_clt/`](03_probability_distributions_and_clt/README.md) | 14 Distributions & Bridge | [`01_discrete_distributions.md`](03_probability_distributions_and_clt/01_discrete_distributions.md), [`02_continuous_distributions.md`](03_probability_distributions_and_clt/02_continuous_distributions.md), [`03_lln_sampling_distributions_and_clt.md`](03_probability_distributions_and_clt/03_lln_sampling_distributions_and_clt.md) |
| [`04_statistical_inference_tests/`](04_statistical_inference_tests/README.md) | Statistical Inference | [`01_estimation_mle_and_confidence_intervals.md`](04_statistical_inference_tests/01_estimation_mle_and_confidence_intervals.md), [`02_hypothesis_testing_type1_type2_power.md`](04_statistical_inference_tests/02_hypothesis_testing_type1_type2_power.md), [`03_t_tests_z_tests_and_anova.md`](04_statistical_inference_tests/03_t_tests_z_tests_and_anova.md), [`04_chi_square_nonparametric_and_resampling.md`](04_statistical_inference_tests/04_chi_square_nonparametric_and_resampling.md) |
| [`05_bivariate_correlation_and_regression/`](05_bivariate_correlation_and_regression/README.md) | Correlation & Modeling | [`01_correlation_and_simple_ols.md`](05_bivariate_correlation_and_regression/01_correlation_and_simple_ols.md), [`02_glm_regularization_bayes_and_specialized.md`](05_bivariate_correlation_and_regression/02_glm_regularization_bayes_and_specialized.md) |
| [`06_stochastic_processes/`](06_stochastic_processes/README.md) | Time-Evolving Random Systems | [`01_markov_chains_and_poisson_processes.md`](06_stochastic_processes/01_markov_chains_and_poisson_processes.md), [`02_random_walks_brownian_motion_and_martingales.md`](06_stochastic_processes/02_random_walks_brownian_motion_and_martingales.md) |
| [`07_machine_learning_taxonomy/`](07_machine_learning_taxonomy/README.md) | Broad ML Types & Exhaustive Methods | Visual 5-type ML classification (`Supervised`, `Unsupervised`, `RL`, `Semi-Supervised`, `Self-Supervised`), full method catalog & `scikit-learn` benchmark |

---

## Quickstart & Automated Verification

```bash
uv sync
uv run ruff check .
uv run pytest -v
uv run stats-lab summary
```

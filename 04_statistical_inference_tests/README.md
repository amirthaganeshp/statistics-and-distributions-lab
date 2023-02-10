# 04 · Statistical Inference: CIs, Spam Type I/II Errors, ANOVA & Chi-Square

Statistical inference uses sample observations to estimate unknown parameters and decide between competing hypotheses while controlling false-positive and false-negative risk.

## Contents in This Folder

1. **[01_estimation_mle_and_confidence_intervals.md](01_estimation_mle_and_confidence_intervals.md)** — Point estimators (Bias, Variance, Consistency, Efficiency), Method of Moments vs Maximum Likelihood Estimation (`MLE`), and `Z` vs `Student-t` Confidence Intervals.
2. **[02_hypothesis_testing_type1_type2_power.md](02_hypothesis_testing_type1_type2_power.md)** — Null vs Alternative hypotheses, `z_obs` & `p`-values, Cohen's `d` effect size, **Bonferroni vs Benjamini–Hochberg FDR**, Spam Detection **Type I (`α`)** vs **Type II (`β`)**, **Statistical Power (`1 − β`)**, and `statsmodels.stats.power`.
3. **[03_t_tests_z_tests_and_anova.md](03_t_tests_z_tests_and_anova.md)** — One-sample, Independent/Welch & Paired `t`-tests (`ttest_1samp`, `ttest_ind`, `ttest_rel`), Two-Proportion Z-test (`proportions_ztest`), and **One-Way ANOVA (`f_oneway`)** + Tukey HSD post-hoc.
4. **[04_chi_square_nonparametric_and_resampling.md](04_chi_square_nonparametric_and_resampling.md)** — **Chi-Square Goodness-of-Fit (`chisquare`)** & **Independence (`chi2_contingency`)**, Fisher Exact (`fisher_exact`), Mann-Whitney U, Wilcoxon, Kruskal-Wallis, and Bootstrap/Permutation resampling.

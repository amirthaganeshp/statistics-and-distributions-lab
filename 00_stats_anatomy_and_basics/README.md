# 00 · Probability & Statistics Dual-Track Roadmap & SciPy Setup

Statistics and Probability solve opposite halves of the same scientific loop:

```text
           [ Model Parameters θ ]
             │                ▲
  Probability│                │ Statistics
  (Deduction)│                │ (Induction / Estimation)
             ▼                │
           [   Observed Data X   ]
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
   Bridge Theory           Inference Decisions
  (LLN, Sampling Dist,    (Confidence Intervals, t/Z tests,
   Central Limit Thm)      Chi-Square, ANOVA, Regression)
```

---

## 1. Repository Guide Map (Long-Form Topic Notes + Python `scipy.stats`)

| Folder | Focus | Key Topics Included |
|---|---|---|
| [`01_probability_foundations/`](../01_probability_foundations/README.md) | Model → Data | Sample spaces, Venn rules, Independence vs Mutual Exclusivity, Bayes' Theorem, Counting (`nPr`/`nCr`), Random Variables, `E[X]`, Variance & Covariance |
| [`02_descriptive_and_study_design/`](../02_descriptive_and_study_design/README.md) | Summarizing & Collecting Data | Measurement scales, Sampling & Simpson's Paradox, **Mean / Median / Mode**, Variance, SD, **MAD**, Skewness, Kurtosis, KDE & Control Limits |
| [`03_probability_distributions_and_clt/`](../03_probability_distributions_and_clt/README.md) | 14 Distributions & Bridge | All Discrete (`Bernoulli`, `Binomial`, `Geometric`, `Poisson`, `Hypergeometric`) & Continuous (`Uniform`, `Normal`, `Z`, `Exponential`, `t`, `χ²`, `F`, `Beta`, `Cauchy`), LLN & CLT up to `n=10,000` |
| [`04_statistical_inference_tests/`](../04_statistical_inference_tests/README.md) | Conclusions from Samples | Confidence Intervals (`z` & `t`), Spam **Type I / II & Power**, `t`-tests, Z-test, **One-Way ANOVA (`f_oneway`)**, **Chi-Square**, Non-Parametric & Bootstrap/Permutation |
| [`05_bivariate_correlation_and_regression/`](../05_bivariate_correlation_and_regression/README.md) | Relationships & Modeling | Pearson `r`, Spearman `ρ`, Simple & Multiple OLS Regression, Diagnostics, GLMs, Regularization (`L₁`/`L₂`), Bayes, PCA, ARIMA, DiD & Survival |

---

## 2. Standard Python Scientific Imports Used Throughout These Guides

```python
import numpy as np
import pandas as pd
from scipy import stats, special
import statsmodels.api as sm
from statsmodels.stats.proportion import proportions_ztest
```

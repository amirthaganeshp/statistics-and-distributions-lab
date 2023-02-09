# 04.3 · Parametric Tests: Student's `t`-Tests, Z-Tests & One-Way ANOVA (`scipy.stats`)

---

## 1. Choosing the Right Parametric Test

### What They Mean & Why We Need Them
Parametric tests leverage known theoretical distributions (`t`, `Z`, `F`) to detect differences in means or proportions with maximum statistical power. Selecting the wrong variant (e.g., independent `t`-test on paired before/after users, or 6 separate `t`-tests instead of ANOVA) either throws away power or explodes false positives.

```mermaid
flowchart TD
    Q["What are you comparing?"]
    One["1 Sample vs Benchmark"] -->|stats.ttest_1samp| T1["One-Sample t-Test"]
    Two["2 Groups"] -->|Continuous Means| T2{"Same Subjects?"}
    Two -->|Binary Conversion Rates| ZP["Two-Proportion Z-Test"]
    T2 -->|Yes: Before & After| TP["Paired t-Test (ttest_rel)"]
    T2 -->|No: Distinct Users| TW["Welch t-Test (ttest_ind, equal_var=False)"]
    Many["3+ Groups"] -->|Continuous Means| AN["One-Way ANOVA (f_oneway) -> Tukey HSD"]
    Q --> One
    Q --> Two
    Q --> Many
```

---

## 2. How Each Test Works & Helps in Practice

1. **One-Sample `t`-Test (`ttest_1samp`):** Checks whether a measured sample mean (e.g., server API latency) reliably meets/misses an SLA benchmark $\mu_0$.
2. **Welch Two-Sample `t`-Test (`ttest_ind(..., equal_var=False)`):** Compares two separate cohorts (Control vs Variant) **without** assuming equal group variances — safer than pooled Student `t` by default.
3. **Paired `t`-Test (`ttest_rel`):** Measures `after - before` within each subject, stripping out person-to-person baseline noise!
4. **Two-Proportion `Z`-Test (`proportions_ztest`):** Evaluates large-`n` binary metrics (`CTR`, signup rate, conversion rate).
5. **One-Way ANOVA (`f_oneway`):** Tests whether *any* mean differs across $k \ge 3$ groups without inflating family-wise $\alpha$. It decomposes **Total Variation (`SST`)** cleanly into **Between-Group Signal (`SSB`)** plus **Within-Group Random Noise (`SSW`)**:

$$\text{Total Variation (SST)} = \text{Between-Group Signal (SSB)} + \text{Within-Group Noise (SSW)}$$

$$\sum_{j=1}^{k}\sum_{i=1}^{n_j} (y_{ij} - \bar{y}_{\text{grand}})^2 \;=\; \sum_{j=1}^{k} n_j (\bar{y}_j - \bar{y}_{\text{grand}})^2 \;+\; \sum_{j=1}^{k}\sum_{i=1}^{n_j} (y_{ij} - \bar{y}_j)^2$$

$$F = \frac{\text{Signal Mean Square (MSB)}}{\text{Noise Mean Square (MSW)}} = \frac{\text{SSB} / (k - 1)}{\text{SSW} / (N - k)}$$

When all group means are equal (`SSB ≈ 0`), `F ≈ 0–1` (`Means Indistinguishable from Noise`). When groups separate cleanly relative to noise, `F` grows large (`p < 0.05`) — follow up with **Tukey HSD (`stats.tukey_hsd`)** to pinpoint *which* exact pairs differ!

---

## 3. Runnable Python Examples (`scipy.stats` & `statsmodels`)

```python
import numpy as np
from scipy import stats
from statsmodels.stats.proportion import proportions_ztest

# 1. One-Sample t-test: Did checkout latency beat 2.0s SLA?
latencies = np.array([1.7, 1.9, 1.8, 2.1, 1.6, 1.8, 1.75, 1.85])
t1, p1 = stats.ttest_1samp(latencies, popmean=2.0, alternative="less")
print(f"One-Sample t={t1:.3f}, p={p1:.4f}")

# 2. Welch Independent t-test (unequal variance safe)
ctrl = np.array([44.2, 46.1, 45.0, 43.8, 47.0, 44.9])
trt = np.array([49.5, 51.2, 50.1, 52.0, 48.8, 50.6])
tw, pw = stats.ttest_ind(trt, ctrl, equal_var=False)
print(f"Welch Independent t={tw:.3f}, p={pw:.5f}")

# 3. Paired t-test (same users measured before & after caching upgrade)
before = np.array([120, 135, 118, 140, 128])
after = np.array([112, 124, 115, 130, 121])
tp, pp = stats.ttest_rel(after, before)
print(f"Paired t={tp:.3f}, p={pp:.4f}")

# 4. Two-Proportion Z-test (A: 120/1000 vs B: 158/1000)
z_stat, z_p = proportions_ztest(count=[158, 120], nobs=[1000, 1000])
print(f"Two-Proportion Z={z_stat:.3f}, p={z_p:.4f}")

# 5. One-Way ANOVA + Tukey HSD across 3 campaigns
g_a = np.array([50, 48, 52, 49, 51, 50])
g_b = np.array([54, 52, 56, 53, 55, 54])
g_c = np.array([62, 60, 64, 61, 63, 62])
f_stat, anova_p = stats.f_oneway(g_a, g_b, g_c)
print(f"One-Way ANOVA F={f_stat:.2f}, p={anova_p:.2e}")
print("Tukey HSD Pairwise p-values:\n", np.round(stats.tukey_hsd(g_a, g_b, g_c).pvalue, 5))
```

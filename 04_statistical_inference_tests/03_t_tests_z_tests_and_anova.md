# 04.3 · Parametric Tests: Student's `t`-Tests, Z-Tests & One-Way ANOVA (`scipy.stats`)

When outcome metrics are quantitative (continuous means) or large-sample binomial proportions, parametric tests maximize statistical power.

---

## 1. `t`-Tests Family & Two-Proportion Z-Test

| Test | Comparing | SciPy / Statsmodels Call |
|---|---|---|
| **One-Sample `t`-Test** | Sample mean vs target benchmark $\mu_0$ | `stats.ttest_1samp(x, popmean=mu0)` |
| **Welch Independent `t`-Test** | Two independent groups (unequal variance OK!) | `stats.ttest_ind(a, b, equal_var=False)` |
| **Paired `t`-Test** | Before vs After measurements on **same** users/items | `stats.ttest_rel(after, before)` |
| **Two-Proportion Z-Test** | Conversion rate $\hat{p}_B$ vs $\hat{p}_A$ (`n > 30`) | `proportions_ztest([conv_b, conv_a], [n_b, n_a])` |

---

## 2. One-Way ANOVA (`F`-Test for 3+ Groups)

Why not run separate pairwise `t`-tests across 4 groups (`6` comparisons)? Each extra test compounds family-wise Type I error ($1 - 0.95^6 \approx 26.5\%$). **ANOVA** tests all group means simultaneously using one variance ratio:
$$F = \frac{\text{Between-Group Variance (MSB)}}{\text{Within-Group Variance (MSW)}} = \frac{\text{SSB} / (k - 1)}{\text{SSW} / (N - k)}$$

- **If `F` is large (`p < α`):** At least one group mean differs significantly from the others. Run **Tukey HSD (`scipy.stats.tukey_hsd`)** next to see *which* exact pairs differ!

---

## 3. Python Examples with `scipy.stats` & `statsmodels`

```python
import numpy as np
from scipy import stats
from statsmodels.stats.proportion import proportions_ztest

# 1. One-Sample t-test: Did checkout page load time beat SLA 2.0s?
latencies = np.array([1.7, 1.9, 1.8, 2.1, 1.6, 1.8, 1.75, 1.85])
t1, p1 = stats.ttest_1samp(latencies, popmean=2.0, alternative="less")
print(f"One-sample t={t1:.3f}, p={p1:.4f}")

# 2. Welch Independent t-test (safest default: does NOT assume equal group variance!)
control = np.array([44.2, 46.1, 45.0, 43.8, 47.0, 44.9])
variant = np.array([49.5, 51.2, 50.1, 52.0, 48.8, 50.6])
tw, pw = stats.ttest_ind(variant, control, equal_var=False)
print(f"Welch Independent t={tw:.3f}, p={pw:.5f}")

# 3. Paired t-test (Before vs After on SAME subjects)
before = np.array([120, 135, 118, 140, 128])
after = np.array([112, 124, 115, 130, 121])
tp, pp = stats.ttest_rel(after, before)
print(f"Paired t={tp:.3f}, p={pp:.4f}")

# 4. Two-Proportion Z-test for A/B conversion rates (A: 120/1000 vs B: 158/1000)
z_stat, z_p = proportions_ztest(count=[158, 120], nobs=[1000, 1000])
print(f"A/B Z-test z={z_stat:.3f}, p={z_p:.4f}")

# 5. One-Way ANOVA (F-Test across 3 marketing channels) + Tukey HSD post-hoc
grp_a = np.array([50, 48, 52, 49, 51, 50])
grp_b = np.array([54, 52, 56, 53, 55, 54])
grp_c = np.array([62, 60, 64, 61, 63, 62])
f_stat, anova_p = stats.f_oneway(grp_a, grp_b, grp_c)
print(f"ANOVA F={f_stat:.2f}, p={anova_p:.2e}")

tukey = stats.tukey_hsd(grp_a, grp_b, grp_c)
print("Tukey HSD Pairwise p-values:\n", np.round(tukey.pvalue, 5))
```

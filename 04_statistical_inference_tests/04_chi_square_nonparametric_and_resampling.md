# 04.4 · Chi-Square Tests, Non-Parametric Alternatives & Resampling (`scipy.stats`)

When data consists of **categorical frequencies** (`Chi-Square` / `Fisher Exact`) or **heavily skewed / ordinal** measurements where Normal/ANOVA assumptions break (`Mann-Whitney U`, `Wilcoxon`, `Kruskal-Wallis`, `Bootstrap`), use these exact tools.

---

## 1. Chi-Square (`χ²`) Tests & Fisher's Exact Test

Measures how far observed categorical counts ($O_i$) diverge from expected null counts ($E_i$):
$$\chi^2 = \sum \frac{(O_i - E_i)^2}{E_i}$$

1. **Chi-Square Goodness-of-Fit (`stats.chisquare`):** Does a 6-sided die (or traffic split `50/30/20`) match expected theoretical counts? (`df = k − 1`)
2. **Chi-Square Test of Independence (`stats.chi2_contingency`):** In an $R \times C$ table, expected cell count is $E_{rc} = \frac{(\text{Row}_r\text{ Sum})(\text{Col}_c\text{ Sum})}{N}$, with `df = (R − 1)(C − 1)`.
3. **Fisher's Exact Test (`stats.fisher_exact`):** Rule of thumb — if **any** expected count $E_{rc} < 5$, use exact Hypergeometric Fisher's test instead of `χ²`!

---

## 2. Non-Parametric Rank Tests & Resampling

| Parametric Test | Non-Parametric Equivalent (`scipy.stats`) | Works On |
|---|---|---|
| Independent `t`-test | **`stats.mannwhitneyu(x, y)`** | Ordinal or skewed 2-sample continuous data |
| Paired `t`-test | **`stats.wilcoxon(after - before)`** | Paired skewed differences |
| One-Way ANOVA | **`stats.kruskal(g1, g2, g3)`** | Comparing 3+ skewed/ordinal groups |
| Parametric CI / Mean diff | **`stats.bootstrap` & `stats.permutation_test`** | Any statistic (median, IQR, p90) with zero normality assumption! |

---

## 3. Python Examples (`scipy.stats`)

```python
import numpy as np
from scipy import stats

# 1. Chi-Square Goodness-of-Fit: Are A/B/C traffic allocations matching 40/40/20 split out of 500?
obs = np.array([218, 192, 90])
exp = np.array([200, 200, 100])
gof_chi2, gof_p = stats.chisquare(f_obs=obs, f_exp=exp)
print(f"Chi2 Goodness-of-Fit = {gof_chi2:.3f}, p = {gof_p:.4f}")

# 2. Chi-Square Test of Independence (Treatment vs Control Pass/Fail 2x2 table)
table = np.array([[68, 32], [48, 52]])
chi2, chi_p, dof, expected = stats.chi2_contingency(table, correction=False)
print(f"Chi2 Independence = {chi2:.3f}, dof={dof}, p={chi_p:.5f}\nExpected:\n{expected}")

# 3. Fisher Exact Test (small cell counts < 5)
small_tbl = np.array([[4, 1], [1, 5]])
odds_ratio, fisher_p = stats.fisher_exact(small_tbl)
print(f"Fisher Exact OR={odds_ratio:.2f}, p={fisher_p:.4f}")

# 4. Skewed non-parametric comparison (Mann-Whitney U & Kruskal-Wallis)
skew_a = [12, 14, 15, 19, 140]  # extreme outlier!
skew_b = [28, 31, 33, 35, 38]
u_stat, u_p = stats.mannwhitneyu(skew_b, skew_a, alternative="two-sided")
print(f"Mann-Whitney U={u_stat:.1f}, p={u_p:.4f}")

# 5. Scipy Exact Permutation Test & Bootstrap CI on Median
perm = stats.permutation_test((skew_b, skew_a), statistic=lambda x, y: np.median(x) - np.median(y), n_resamples=2000, random_state=42)
boot = stats.bootstrap((np.array([10, 14, 18, 22, 29, 31, 95]),), np.median, n_resamples=2000, random_state=42)
print(f"Permutation Median Diff p={perm.pvalue:.4f} | Bootstrap 95% CI of Median=[{boot.confidence_interval.low:.1f}, {boot.confidence_interval.high:.1f}]")
```

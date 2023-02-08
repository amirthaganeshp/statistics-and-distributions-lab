# 04.4 · Chi-Square Tests, Non-Parametric Alternatives & Resampling (`scipy.stats`)

---

## 1. Chi-Square ($\chi^2$) Tests & Fisher's Exact Test

### What They Mean & Why We Need Them
Continuous mean tests (`t`-test, `ANOVA`) do **not** apply to categorical count tables (`Desktop vs Mobile × Converted vs Bounced`). Chi-Square compares **Observed counts ($O_i$)** against what you would expect purely by chance (**Expected counts $E_i$**):

$$\chi^2 = \sum \frac{(O_i - E_i)^2}{E_i}$$

- **Goodness-of-Fit (`stats.chisquare`):** Checks whether observed category frequencies match an expected baseline ratio (e.g., equal `1/6` die rolls or `40/40/20` experiment traffic allocation).
- **Test of Independence (`stats.chi2_contingency`):** Computes $E_{rc} = \frac{\text{Row}_r \times \text{Col}_c}{N}$ across an $R \times C$ contingency table to test whether two categorical attributes are related.
- **Fisher's Exact Test (`stats.fisher_exact`):** Always switch to Fisher's exact Hypergeometric test when **any** expected cell count $E_{rc} < 5$, because the smooth $\chi^2$ approximation breaks down on sparse tables.

```text
2x2 Table:            Pass       Fail
  Treatment (n=100)  O=68       O=32     (If independent, E = 58 Pass, 42 Fail)
  Control   (n=100)  O=48       O=52
  --> Large (O - E)^2 / E proves outcomes depend on Treatment!
```

---

## 2. Non-Parametric Rank Tests & Resampling (`Bootstrap` / `Permutation`)

### What They Mean & Why We Need Them
Real-world salaries, order totals, and session durations are often heavily skewed or filled with extreme outliers (`10x` whales). Non-parametric rank tests convert values to ranks (`1..N`) so extreme outliers lose leverage, while **Bootstrapping** and **Permutation Tests** compute valid p-values and confidence intervals for **any metric** (`Median`, `p90`, `IQR`) directly from the data!

| Standard Test | Rank Non-Parametric Replacement (`scipy.stats`) | Exact Resampling Alternative |
|---|---|---|
| Independent `t`-test | `stats.mannwhitneyu(x, y)` | `stats.permutation_test` |
| Paired `t`-test | `stats.wilcoxon(after - before)` | Paired sign-flip permutation |
| One-Way ANOVA | `stats.kruskal(g1, g2, g3)` | Multi-group permutation |
| Mean CI | Rank-based Hodges-Lehmann / Quantile CI | `stats.bootstrap` |

---

## 3. Runnable Python Examples (`scipy.stats`)

```python
import numpy as np
from scipy import stats

# 1. Chi-Square Goodness-of-Fit: Checking experiment traffic split 40/40/20 across 500 users
obs_traffic = np.array([218, 192, 90])
exp_traffic = np.array([200, 200, 100])
gof_chi2, gof_p = stats.chisquare(f_obs=obs_traffic, f_exp=exp_traffic)
print(f"Sample Ratio Mismatch Check: Chi2={gof_chi2:.3f}, p={gof_p:.4f}")

# 2. Chi-Square Test of Independence (2x2 Treatment vs Control outcomes)
table = np.array([[68, 32], [48, 52]])
chi2, chi_p, dof, expected = stats.chi2_contingency(table, correction=False)
print(f"Chi2 Independence={chi2:.3f}, dof={dof}, p={chi_p:.5f}\nExpected Counts:\n{expected}")

# 3. Fisher Exact Test (small counts < 5)
_, fisher_p = stats.fisher_exact([[4, 1], [1, 5]])
print(f"Fisher Exact p={fisher_p:.4f}")

# 4. Non-Parametric Mann-Whitney U & Permutation Test under outliers
skew_a = np.array([12, 14, 15, 19, 140], dtype=float)
skew_b = np.array([28, 31, 33, 35, 38], dtype=float)
_, mw_p = stats.mannwhitneyu(skew_b, skew_a, alternative="two-sided")
perm = stats.permutation_test((skew_b, skew_a), lambda x, y: np.median(x) - np.median(y), n_resamples=2000, random_state=42)
boot = stats.bootstrap((skew_a,), np.median, n_resamples=2000, random_state=42)
print(f"Mann-Whitney p={mw_p:.4f} | Perm Median Diff p={perm.pvalue:.4f}")
print(f"Bootstrap 95% CI of Median=[{boot.confidence_interval.low:.1f}, {boot.confidence_interval.high:.1f}]")
```

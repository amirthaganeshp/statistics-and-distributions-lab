# 04 · Statistical Inference: Confidence Intervals, Type I/II Errors, Chi-Square & ANOVA

The Statistical Inference track uses sample statistics to estimate unknown population parameters (`Confidence Intervals`, `MLE`) and run formal decision tests (`t-tests`, `Z-tests`, `Chi-Square`, `ANOVA`, `Non-Parametric`, and `Bootstrap/Permutation`).

---

## 1. Confidence Intervals (`z` and `t` Intervals)

- When `σ` is known (or large `n` proportion): $\bar{x} \pm z_{\alpha/2}\frac{\sigma}{\sqrt{n}}$.
- When `σ` is unknown (realistic small/medium `n`): $\bar{x} \pm t_{\alpha/2,\, n-1}\frac{s}{\sqrt{n}}$.
- **Frequentist Meaning:** Across 100 repeated random samples, ~95 of those constructed 95% confidence intervals capture the fixed true parameter `μ`.

```python
import numpy as np
from scipy import stats

sample = np.array([48.2, 51.0, 49.5, 53.1, 47.8, 50.4, 52.0, 49.1, 51.3, 50.2])
ci_low, ci_high = stats.t.interval(
    confidence=0.95,
    df=len(sample) - 1,
    loc=np.mean(sample),
    scale=stats.sem(sample),
)
print(f"95% Student-t CI: [{ci_low:.2f}, {ci_high:.2f}]")
```

---

## 2. Type I (`α`), Type II (`β`) Errors & Power (`1 − β`) — Spam Filter Example

Testing `H₀: Email is Legitimate (Ham)` vs `Hₐ: Email is Spam`:

| Truth ↓ / Filter Decision → | Keep in Inbox (Fail to Reject `H₀`) | Move to Spam (Reject `H₀`) |
|---|---|---|
| **Actually Real Email (`H₀`)** | Correct Inbox (`1 − α`) | **Type I Error (`α`, False Positive):** Important mail lost in Spam! |
| **Actually Spam (`Hₐ`)** | **Type II Error (`β`, False Negative):** Spam slips into Inbox! | **Statistical Power (`1 − β`, True Positive):** Spam blocked cleanly! |

Lowering `α` without collecting more evidence shifts the cutoff right and increases `β` (fewer false spam flags, more spam missed). Increasing **sample size (`n`)** or **signal separation (`d`)** improves Power `1 − β` simultaneously.

---

## 3. Parametric, Chi-Square, ANOVA & Non-Parametric Tests (`scipy.stats`)

| Test | SciPy Call | When to Use |
|---|---|---|
| **One-Sample / Independent / Paired `t`-test** | `stats.ttest_1samp` / `ttest_ind(..., equal_var=False)` / `ttest_rel` | Comparing 1–2 group means (Welch `equal_var=False` is safer by default) |
| **Chi-Square Goodness-of-Fit** | `stats.chisquare(f_obs, f_exp)` | Check if observed category counts match expected ratios |
| **Chi-Square Test of Independence** | `stats.chi2_contingency(table)` | Test whether two categorical variables in a contingency table are independent |
| **Fisher's Exact Test** | `stats.fisher_exact(table_2x2)` | Exact `2×2` test when any expected cell count `< 5` |
| **One-Way ANOVA (`F`-test)** | `stats.f_oneway(g1, g2, g3)` | Compare `3+` group means simultaneously without multiple-testing α inflation |
| **Mann-Whitney U / Wilcoxon / Kruskal-Wallis** | `stats.mannwhitneyu` / `wilcoxon` / `kruskal` | Rank-based non-parametric alternatives for skewed or ordinal data |
| **Permutation & Bootstrap** | `stats.permutation_test` / `stats.bootstrap` | Distribution-free exact resampling checks |

```python
import numpy as np
from scipy import stats

# 1. Welch Independent t-test (2 groups, possibly unequal variances)
ctrl = np.array([12.1, 14.3, 13.5, 11.8, 13.9, 12.6])
trt = np.array([15.2, 16.0, 14.9, 17.1, 15.8, 16.4])
t_stat, t_p = stats.ttest_ind(trt, ctrl, equal_var=False)
print(f"Welch t={t_stat:.3f}, p={t_p:.5f}")

# 2. One-Way ANOVA comparing 3 marketing campaigns
g1 = [48, 52, 50, 49, 51]
g2 = [53, 55, 52, 54, 56]
g3 = [60, 63, 61, 59, 62]
f_stat, anova_p = stats.f_oneway(g1, g2, g3)
print(f"ANOVA F={f_stat:.3f}, p={anova_p:.6f}")

# 3. Chi-Square Test of Independence (2x2 contingency table: [Pass, Fail])
table = np.array([[68, 32], [48, 52]])
chi2, chi_p, dof, expected = stats.chi2_contingency(table, correction=False)
print(f"Chi-Square={chi2:.3f}, dof={dof}, p={chi_p:.5f}")

# 4. Non-Parametric Mann-Whitney U & Kruskal-Wallis
u_stat, u_p = stats.mannwhitneyu(trt, ctrl, alternative="two-sided")
kw_stat, kw_p = stats.kruskal(g1, g2, g3)
print(f"Mann-Whitney p={u_p:.5f} | Kruskal-Wallis p={kw_p:.6f}")
```

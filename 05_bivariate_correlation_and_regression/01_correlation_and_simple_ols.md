# 05.1 · Bivariate Correlation (`r`, `ρ`), OLS Regression & Residual Diagnostics

Quantifying association cleanly prevents mistaking curves or single leverage outliers for linear trends.

---

## 1. Pearson (`r`) vs Spearman (`ρ`) vs Kendall (`τ`)

| Metric | Measures | Sensitive to Outliers? | `scipy.stats` Call |
|---|---|---|---|
| **Pearson `r`** | **Linear** correlation `[-1, +1]` | **Yes** — 1 leverage point can flip sign! | `stats.pearsonr(x, y)` |
| **Spearman `ρ`** | Monotonic **rank** correlation | No (uses ranks `1..n`) | `stats.spearmanr(x, y)` |
| **Kendall `τ`** | Concordant vs discordant pair ratio | No (very robust on small ordinal sets) | `stats.kendalltau(x, y)` |

---

## 2. Simple & Multiple Linear Regression (`OLS`) & Multicollinearity (`VIF`)

Minimizing $\text{RSS} = \sum (y_i - \hat{y}_i)^2$ gives slope $\hat{\beta}_1 = r \frac{s_y}{s_x}$ and intercept $\hat{\beta}_0 = \bar{y} - \hat{\beta}_1\bar{x}$.
- **$R^2$:** Fraction of variance explained ($1 - \text{RSS}/\text{TSS}$). Notice: **Adjusted $R^2$** penalizes useless extra predictors!
- **Anscombe's Quartet Visual Lesson (`Always Plot Residuals!`):**

```text
  Dataset 1 (Clean Linear)        Dataset 2 (Curved!)             Dataset 3/4 (1 Leverage Outlier!)
    |        .*                     |      . * .                    |                    *  <-- pulls line!
    |     .*                        |   .         .                 |    . . * . . .
    |  .*                           | .             .               |  .
    +------------->                 +------------->                 +--------------------->
  All share EXACT same mean, SD, r = +0.816 & OLS slope 0.500!
```
- **Multicollinearity (`VIF`):** If two predictors correlate near `r = 0.99`, OLS coefficients swing wildly with tiny noise changes (`VIF > 5–10` flags multicollinearity).

---

## 3. Python Examples (`scipy.stats`, `statsmodels`)

```python
import numpy as np
from scipy import stats
import statsmodels.api as sm

# 1. Pearson vs Spearman + Leverage Outlier Sensitivity
x = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9.5])
y = np.array([2.0, 4.1, 5.9, 8.2, 9.9, 12.1, 14.0, 15.8, 1.5])  # last point is a leverage outlier!

r_val, p_r = stats.pearsonr(x, y)
rho_val, p_rho = stats.spearmanr(x, y)
fit = stats.linregress(x, y)
print(f"With Outlier -> Pearson r={r_val:.3f} vs Spearman rho={rho_val:.3f} (rank resists leverage!)")
print(f"OLS Slope={fit.slope:.3f}, Intercept={fit.intercept:.3f}, R^2={fit.rvalue**2:.3f}")

# 2. Multiple OLS Regression + p-values, Adjusted R^2, AIC & Residual Check via statsmodels
rng = np.random.default_rng(7)
X = rng.normal(size=(120, 2))
y_multi = 3.0 + 2.5 * X[:, 0] - 1.2 * X[:, 1] + rng.normal(0, 0.8, 120)
model = sm.OLS(y_multi, sm.add_constant(X)).fit()
print(model.summary().tables[1])
print(f"Adj R^2={model.rsquared_adj:.3f}, AIC={model.aic:.1f}, Residual Mean={model.resid.mean():.4f}")
```

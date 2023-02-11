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

## 3. The 4 Core Linear Regression Assumptions (`LINE` Diagnostic Tests)

OLS parameter estimates, `p`-values, confidence intervals, and prediction intervals depend on residuals $e_i = y_i - \hat{y}_i$ passing the **4 LINE assumptions**:

```text
  L: Residuals vs Fitted     I: Residuals vs Order       N: Normal Q-Q Plot        E: Scale-Location (|e|)
   e |   .  . .   .           e | .   .   .   .             z |        * *            √|e| |        *  *
  ---+-------------- ŷ       ---+------------- t           ---+------*-------- z        |   *  *    *
   0 | .    .   .             0 |   .   .   .                 |   * *                ---+------------- ŷ
  Good: Random cloud         Good: No wave (DW≈2)          Good: Hugs diagonal       Good: Flat even band
  Bad:  U-curve / Arch       Bad:  Drift wave (DW<1.4)     Bad:  S-curve / Heavy tail Bad: Funnel / Fan (>)
```

| Letter | Assumption & Meaning | What Breaks if Violated? | Visual Plot | Formal Statistical Test (`p < 0.05` Flags Violation) | Practical Fix |
|---|---|---|---|---|---|
| **L** | **Linearity** ($E[\varepsilon \mid X] = 0$) | Biased slopes & terrible extrapolation outside seen range | **Residuals vs Fitted ($\hat{y}$)** | **Ramsey RESET / Quadratic $F$-test** (adds $\hat{y}^2, \hat{y}^3$) or **Rainbow test** | Add $x^2$, splines, $\log(X)$, or tree/GAM model |
| **I** | **Independence** ($\text{Cov}(\varepsilon_i, \varepsilon_j) = 0$) | Standard errors shrink artificially $\implies$ fake `p < 0.05`! | **Residuals vs Time/Order ($t$)** & ACF | **Durbin–Watson** ($DW \in [1.5, 2.5]$ ok; $DW < 1.5$ = positive autocorr) or **Ljung–Box** | Lag variables, ARIMA errors, or **Newey–West HAC** SEs |
| **N** | **Normality** ($\varepsilon \sim \mathcal{N}(0, \sigma^2)$) | Prediction intervals & small-`n` `t`/`F` tests become inaccurate | **Normal Q–Q Plot** & Histogram | **Shapiro–Wilk** (`stats.shapiro`, best for $n < 5000$) or **Jarque–Bera** (`stats.jarque_bera`) | Transform $Y$ ($\log$, Box–Cox), robust Huber/quantile reg, or bootstrap |
| **E** | **Equal Variance / Homoscedasticity** ($\text{Var}(\varepsilon \mid X) = \sigma^2$) | OLS loses efficiency; `p`-values & CIs under/over-reject | **Scale–Location ($\sqrt{\lvert e_{\text{std}}\rvert}$ vs $\hat{y}$)** | **Breusch–Pagan** ($n R^2_{e^2 \sim \hat{y}} \sim \chi^2_1$) or **White's Test** | **HC3 Robust Standard Errors**, Weighted Least Squares (WLS), or $\log(Y)$ |

$$DW = \frac{\sum_{t=2}^n (e_t - e_{t-1})^2}{\sum_{t=1}^n e_t^2} \approx 2(1 - \hat{\rho}_1), \qquad JB = \frac{n}{6}\left(S^2 + \frac{(K - 3)^2}{4}\right) \sim \chi^2_2, \qquad BP = n \cdot R^2_{\,e^2 \sim X} \sim \chi^2_p$$

---

## 4. Python Examples (`scipy.stats`, `numpy`)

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

# 3. Complete 4-Test LINE Diagnostics using only NumPy + SciPy
x_lin = np.linspace(1, 10, 80)
y_clean = 2.0 + 1.5 * x_lin + rng.normal(0, 0.9, size=80)
ols = stats.linregress(x_lin, y_clean)
y_hat = ols.intercept + ols.slope * x_lin
resid = y_clean - y_hat

# [L] Linearity test (Quadratic RESET-style curvature F-test: regress e on [1, y_hat, y_hat^2])
X_q = np.column_stack([np.ones_like(y_hat), y_hat, y_hat**2])
beta_q, _, _, _ = np.linalg.lstsq(X_q, resid, rcond=None)
ss_res0, ss_res_q = np.sum(resid**2), np.sum((resid - X_q @ beta_q) ** 2)
f_reset = ((ss_res0 - ss_res_q) / 1) / (ss_res_q / (len(resid) - 3))
p_lin = stats.f.sf(f_reset, 1, len(resid) - 3)

# [I] Independence test (Durbin-Watson statistic: ~2.0 means no lag-1 autocorrelation)
dw = np.sum(np.diff(resid) ** 2) / ss_res0

# [N] Normality tests (Shapiro-Wilk & Jarque-Bera)
sw_stat, p_norm = stats.shapiro(resid)
jb_stat, p_jb = stats.jarque_bera(resid)

# [E] Equal Variance / Homoscedasticity (Breusch-Pagan LM = n * R^2_{e^2 ~ y_hat})
_, _, r_bp, _, _ = stats.linregress(y_hat, resid**2)
bp_lm = len(resid) * (r_bp**2)
p_homosced = stats.chi2.sf(bp_lm, df=1)

print(f"L (Linearity RESET p={p_lin:.3f}) | I (DW={dw:.2f}) | N (Shapiro p={p_norm:.3f}, JB p={p_jb:.3f}) | E (BP p={p_homosced:.3f})")
```

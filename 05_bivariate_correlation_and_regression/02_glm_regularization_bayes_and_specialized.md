# 05.2 · GLMs (`Logistic`, `Poisson`), Regularization, Bayesian Inference & Subfields

Beyond OLS lines, practical statistical modeling generalizes to binary/count targets, penalizes multicollinearity, updates Bayesian priors, and reduces high-dimensional telemetry.

---

## 1. Generalized Linear Models (`Logistic` & `Poisson`) & Regularization

- **Logistic Regression (`Bernoulli / Binomial GLM`):** Maps linear score $z = w^\top x + b$ through sigmoid $\sigma(z) = \frac{1}{1 + e^{-z}} \in (0, 1)$ minimizing log-loss. Interpreting weights: $e^{w_j}$ is the **Odds Ratio** multiplier per unit increase in $x_j$.
- **Poisson Regression (`Count GLM`):** Models non-negative arrival counts via $\log(\lambda) = w^\top x + b$.
- **Regularization (`L₂` Ridge, `L₁` Lasso, `ElasticNet`) & `AIC`/`BIC`:**
  - Ridge shrinks all correlated weights smoothly ($\lambda \sum w_j^2$).
  - Lasso forces irrelevant weights cleanly to `0` ($\lambda \sum |w_j|$).
  - `AIC = 2k - 2\ln(\hat{L})` and `BIC = k\ln(n) - 2\ln(\hat{L})` penalize extra parameters `k` when comparing candidate models.

```python
import numpy as np
import statsmodels.api as sm
from sklearn.linear_model import RidgeCV

rng = np.random.default_rng(42)
X = rng.normal(size=(150, 3))
logits = -0.5 + 1.4 * X[:, 0] - 0.9 * X[:, 1]
y_bin = (rng.random(150) < 1 / (1 + np.exp(-logits))).astype(int)

# 1. Logistic Regression with exact Odds Ratios & p-values (statsmodels Logit)
logit_fit = sm.Logit(y_bin, sm.add_constant(X)).fit(disp=False)
print("Logistic Odds Ratios:", np.round(np.exp(logit_fit.params), 3))

# 2. Cross-Validated Ridge (L2) Regression (sklearn)
y_cont = 2.0 * X[:, 0] + 1.5 * X[:, 1] + rng.normal(0, 0.5, 150)
ridge = RidgeCV(alphas=np.logspace(-2, 2, 20)).fit(X, y_cont)
print(f"Best Ridge alpha={ridge.alpha_:.3f}, Coefs={np.round(ridge.coef_, 3)}")
```

---

## 2. Bayesian Statistics vs Frequentist Inference (`Prior × Likelihood → Posterior`)

Instead of fixed `μ` and random intervals, Bayesian inference puts a **probability distribution over the unknown parameter `θ`**:
- Example (A/B Conversion Rate): Start with `Beta(α=2, β=8)` prior, observe `k = 18` clicks in `n = 100` views → **Posterior is exact `Beta(20, 90)`** with direct 95% **Credible Interval**!
- When conjugate priors aren't available, **MCMC (PyMC / Metropolis-Hastings)** draws samples directly from the posterior.

```python
from scipy import stats

# Bayesian Beta-Binomial Updating + Direct 95% Credible Interval
prior_a, prior_b = 2, 8
successes, trials = 18, 100
posterior = stats.beta(a=prior_a + successes, b=prior_b + (trials - successes))
lo, hi = posterior.interval(0.95)
print(f"Posterior Mean CTR={posterior.mean():.4f}, 95% Credible Interval=[{lo:.4f}, {hi:.4f}]")
```

---

## 3. Multivariate, Time Series, Causal Inference & Survival Summaries

- **Multivariate (`PCA`):** `sklearn.decomposition.PCA` projects correlated columns onto orthogonal variance axes (`explained_variance_ratio_`).
- **Time Series (`Trend + Seasonality + Autocorrelation + ARIMA`):** Always split chronologically (`past → future`); verify ACF/PACF and stationarity before fitting SARIMAX/Exponential Smoothing.
- **Causal Inference (`DiD` / `Propensity Score` / `IV`):** Difference-in-Differences measures $(Y_{\text{Trt,Post}} - Y_{\text{Trt,Pre}}) - (Y_{\text{Ctrl,Post}} - Y_{\text{Ctrl,Pre}})$ under the **parallel trends** assumption.
- **Survival Analysis (`Kaplan-Meier` / `Cox PH`):** Handles **right-censored** subjects cleanly (`time`, `event_observed`) instead of dropping incomplete follow-ups!

# 05 · Bivariate Correlation, Linear Regression & Advanced Modeling (`scipy.stats` & `statsmodels`)

When analyzing relationships between two or more continuous variables (`Bivariate data` on the Statistics track), we quantify association via **Correlation (`r`, `ρ`)** and build predictive equations via **Ordinary Least Squares (`OLS`)** or regularized/generalized models.

---

## 1. Pearson (`r`) vs Spearman (`ρ`) Correlation

- **Pearson `r`:** Measures **linear** strength & direction in `[-1, +1]`:
  $$r = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum (x_i - \bar{x})^2 \sum (y_i - \bar{y})^2}}$$
  *Watch out:* sensitive to extreme **leverage outliers**, and `r = 0` does not rule out non-linear curves (e.g., `y = x²`) or causality ("correlation ≠ causation").
- **Spearman `ρ`:** Applies Pearson `r` to **ranks**, detecting monotonic non-linear relationships while resisting outliers.

```python
import numpy as np
from scipy import stats

x = np.array([1, 2, 3, 4, 5, 6, 7, 8], dtype=float)
y = np.array([2.1, 3.9, 6.2, 8.1, 9.8, 12.2, 13.9, 16.0])

r, p_pearson = stats.pearsonr(x, y)
rho, p_spearman = stats.spearmanr(x, y)
print(f"Pearson r={r:.4f} (p={p_pearson:.2e}) | Spearman rho={rho:.4f}")
```

---

## 2. Least-Squares Linear Regression (`OLS`), `R²` & Residual Diagnostics

Minimizing Sum of Squared Residuals $\text{RSS} = \sum (y_i - \hat{y}_i)^2$ produces slope $\hat{\beta}_1 = r \frac{s_y}{s_x}$ and intercept $\hat{\beta}_0 = \bar{y} - \hat{\beta}_1\bar{x}$.
- **$R^2$ (Coefficient of Determination):** Fraction of target variance explained by the model: $1 - \text{RSS}/\text{TSS}$.
- **Diagnostics:** Plot residuals $e_i = y_i - \hat{y}_i$ vs $\hat{y}_i$ to verify linearity, homoscedasticity (constant spread), and absence of high-leverage points.

```python
from scipy import stats

fit = stats.linregress(x, y)
print(f"Slope={fit.slope:.3f}, Intercept={fit.intercept:.3f}, R^2={fit.rvalue**2:.4f}, p={fit.pvalue:.2e}")
```

---

## 3. Generalized Linear Models (`Logistic`, `Poisson`), Regularization & Bayes

- **Logistic Regression:** Models log-odds $\ln\frac{p}{1-p} = w^\top x + b$ for binary outcomes (`Spam/Ham`, `Churn`).
- **Poisson Regression:** Models count data `log(λ) = wᵀx + b` for non-negative arrival rates.
- **Regularization (`L₂` Ridge / `L₁` Lasso):** Adds penalty term `λ‖w‖` to prevent overfitting under multicollinearity, selected via Cross-Validation or `AIC`/`BIC`.
- **Bayesian Inference:** Combines `Prior P(θ)` × `Likelihood P(Data|θ)` into a full **Posterior Distribution** with direct 95% Credible Intervals (using closed-form conjugate priors like Beta–Binomial or MCMC sampling).

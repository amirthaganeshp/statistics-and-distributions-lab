# 01.4 · Random Variables, PMF/PDF/CDF, Expected Value, Variance & Covariance

A **Random Variable (`X`)** maps random experimental outcomes cleanly onto real numbers so algebra, expectations, and optimization apply.

---

## 1. PMF vs PDF vs CDF vs PPF

- **Discrete PMF (`Probability Mass Function`):** $p(x) = P(X = x) \ge 0$, $\sum_x p(x) = 1$.
- **Continuous PDF (`Probability Density Function`):** $f(x) \ge 0$, $\int_{-\infty}^\infty f(x)\,dx = 1$. Note that $f(x)$ can exceed $1$ (density is height per unit $x$, NOT probability!), while $P(a \le X \le b) = \int_a^b f(x)\,dx$ and $P(X = c) = 0$.
- **CDF (`Cumulative Distribution Function`):** $F(x) = P(X \le x)$ works uniformly for both discrete and continuous variables.
- **PPF (`Percent Point Function / Inverse CDF`):** Given probability $q \in (0, 1)$, finds threshold $x$ such that $P(X \le x) = q$ (e.g., critical cutoff $z_{0.975} = 1.96$).

---

## 2. Expectation, Variance, Covariance & Correlation

### What They Mean & Why We Need Them
We often need single-number summaries of an entire probability law: its **center of gravity (`E[X]`)**, **risk/spread around that center (`Var(X)`)**, and **how two assets or errors move together (`Cov(X, Y)`)**. Without covariance, risk models underestimate crisis spikes when variables move in lockstep!

**Expected Value (Population Mean `μ`):**

$$E[X] = \sum_x x\, p(x) \quad \text{or} \quad \int_{-\infty}^\infty x\, f(x)\,dx$$

**Variance (`σ²`) & Standard Deviation (`σ`):**

$$\text{Var}(X) = E[(X - \mu)^2] = E[X^2] - (E[X])^2$$

```text
Positive Cov(X,Y) > 0          Negative Cov(X,Y) < 0 (Hedge!)
  y |      . .                   y | . .
    |    . .                       |   . .
    |  . .                         |     . .
    +----------> x                 +----------> x
```
- **Linearity Rules (Critical in Portfolios & Sums of Errors!):**
  - $E[aX + bY] = aE[X] + bE[Y]$ (**always holds, even if `X` and `Y` are dependent!**)
  - $\text{Var}(aX + b) = a^2 \text{Var}(X)$
  - $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)$
  - $\text{Cov}(X, Y) = E[(X - \mu_X)(Y - \mu_Y)]$, and standardized $\rho(X, Y) = \frac{\text{Cov}(X, Y)}{\sigma_X \sigma_Y} \in [-1, 1]$.

---

## 3. Joint/Marginal Distributions, Inequalities & Total Variance

### A. Joint vs Marginal Distributions (`2D Contour Intuition`)
- **Joint PMF / PDF:** $f_{X,Y}(x, y)$ captures simultaneous behavior; **Marginalizing** sums or integrates out the other variable: $f_X(x) = \int_{-\infty}^{\infty} f_{X,Y}(x, y)\,dy$.
- **Independence Test:** $X \perp Y \iff f_{X,Y}(x, y) = f_X(x) f_Y(y)$ everywhere (zero correlation $\rho = 0$ is necessary, but only guarantees independence for *Multivariate Normal* pairs).

### B. Markov's & Chebyshev's Distribution-Free Inequalities
Why do we need these? The **68–95–99.7% Empirical Rule** only works for Normal curves. **Chebyshev's Inequality** guarantees bounds for *any* finite-variance distribution (even heavily skewed data):

$$P(X \ge a) \le \frac{E[X]}{a} \quad (\text{Markov, } X \ge 0)$$

$$P(|X - \mu| \ge k\sigma) \le \frac{1}{k^2} \quad (\text{Chebyshev: at least } 75\% \text{ inside } \pm 2\sigma,\; 88.9\% \text{ inside } \pm 3\sigma!)$$

### C. Law of Iterated Expectations & Total Variance (EVE's Law)
Crucial in hierarchical models, mixture models, and ANOVA:

$$E[Y] = E\big[E[Y \mid X]\big], \qquad \text{Var}(Y) = \underbrace{E\big[\text{Var}(Y \mid X)\big]}_{\text{Within-Group Noise}} + \underbrace{\text{Var}\big(E[Y \mid X]\big)}_{\text{Between-Group Signal}}$$

---

## 4. Python & `scipy.stats` Examples

```python
import numpy as np
from scipy import stats

# 1. Custom Discrete Random Variable via scipy.stats.rv_discrete
outcomes = np.array([0, 10, 50, 100])
probs = np.array([0.50, 0.30, 0.15, 0.05])
payout_rv = stats.rv_discrete(name="payout", values=(outcomes, probs))

print(f"Expected Value E[X]: ${payout_rv.mean():.2f}")
print(f"Variance Var(X):     {payout_rv.var():.2f}")
print(f"Std Dev SD(X):       ${payout_rv.std():.2f}")
print(f"CDF P(X <= 10):      {payout_rv.cdf(10):.2f}")

# 2. Continuous Random Variable CDF & Inverse CDF (PPF) via Normal(100, 15)
iq_rv = stats.norm(loc=100, scale=15)
print("P(100 <= X <= 130):", round(iq_rv.cdf(130) - iq_rv.cdf(100), 4))
print("Top 5% cutoff (PPF 0.95):", round(iq_rv.ppf(0.95), 2))

# 3. Portfolio Variance with Covariance (why diversification works)
rng = np.random.default_rng(10)
asset_a = rng.normal(0.08, 0.15, 1000)
asset_b = -0.6 * asset_a + rng.normal(0.06, 0.10, 1000)  # Negatively correlated hedge!
cov_matrix = np.cov(asset_a, asset_b, ddof=1)
corr = np.corrcoef(asset_a, asset_b)[0, 1]
print(f"Cov Matrix:\n{np.round(cov_matrix, 4)}\nCorrelation rho = {corr:.3f}")

# 4. Empirical verification of Chebyshev's Inequality (1 - 1/k^2) on skewed Exponential data
skewed = rng.exponential(scale=10.0, size=20000)
mu_s, sd_s = skewed.mean(), skewed.std(ddof=1)
for k in (2, 3):
    inside = np.mean(np.abs(skewed - mu_s) < k * sd_s)
    print(f"Within {k} SDs: {inside:.3f} (Chebyshev min guarantee >= {1 - 1 / k**2:.3f})")
```

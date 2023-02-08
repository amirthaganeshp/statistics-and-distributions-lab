# 04.1 · Point Estimation, Maximum Likelihood (MLE) & Confidence Intervals

---

## 1. Properties of Good Point Estimators ($\hat{\theta}$)

### What It Means
A **point estimator** is a formula (such as the sample mean $\bar{X}$ or sample variance $s^2$) calculated from observed data to guess an unknown population truth $\theta$ (such as true mean $\mu$ or true variance $\sigma^2$). Because samples fluctuate randomly, different formulas behave differently.

### Why We Need It & How It Helps
Using a biased or noisy estimator systematically misleads business metrics or shrinks/inflates uncertainty. Checking four properties ensures an estimator can be trusted in production:

1. **Unbiasedness:** $E[\hat{\theta}] = \theta$. On average across repeated samples, the estimator hits the target without systematically over- or under-estimating (why `np.var(x, ddof=1)` divides by $n-1$ instead of $n$).
2. **Consistency:** As $n \to \infty$, $\hat{\theta}_n \xrightarrow{p} \theta$. Collecting more data reliably shrinks error to zero.
3. **Efficiency:** Between two unbiased estimators, the one with **smaller variance** wins. On clean Normal data, Mean beats Median (`1.57×` lower variance); on heavy-tailed Laplace/Cauchy data, Median beats Mean!
4. **Bias–Variance Tradeoff (`MSE`):**

$$\text{MSE}(\hat{\theta}) = \text{Var}(\hat{\theta}) + \left[\text{Bias}(\hat{\theta})\right]^2$$

```mermaid
flowchart LR
    T["True Population Parameter θ"]
    U["Unbiased + Low Variance (Ideal Target Center)"]
    B["High Bias, Low Variance (Systematic Miss)"]
    V["Unbiased, High Variance (Scattered Ring)"]
    T --> U
    T --> B
    T --> V
```

---

## 2. Method of Moments (MoM) vs Maximum Likelihood Estimation (MLE)

### What It Means
- **Method of Moments (MoM):** Equate theoretical moments ($E[X], E[X^2]$) directly to sample averages ($\bar{x}, \frac{1}{n}\sum x_i^2$) and solve algebraically. Fast and intuitive, though not always minimum variance.
- **Maximum Likelihood Estimation (MLE):** Asks *"Which parameter value $\theta$ makes the data we actually observed most probable?"* We maximize the sum of log-probabilities (log-likelihood):

$$\hat{\theta}_{\text{MLE}} = \arg\max_{\theta} \sum_{i=1}^{n} \log f(x_i \mid \theta)$$

### Why We Need It & How It Helps
MLE powers Logistic Regression, Poisson/GLM regression, ARIMA time series, neural cross-entropy loss, and `scipy.stats.<dist>.fit()`. As $n$ grows large, MLE automatically achieves the lowest theoretically possible variance (Cramér–Rao lower bound)!

```text
Candidate Curve 1 (mu=30):  Data points sit in flat tail -> Low Log-Likelihood
Candidate Curve 2 (mu=50):  Data points cluster near peak -> MAX Log-Likelihood (MLE Winner!)
```

---

## 3. Confidence Intervals ($z$ vs Student's-$t$ Intervals)

### What It Means
Instead of reporting a single brittle guess ($\bar{x} = 50.2$), a **Confidence Interval** pairs the point estimate with a Margin of Error:

$$\text{Normal } z\text{-Interval (known } \sigma \text{):} \quad \bar{x} \pm z_{\alpha/2}\frac{\sigma}{\sqrt{n}}$$

$$\text{Proportion } z\text{-Interval:} \quad \hat{p} \pm z_{\alpha/2}\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}$$

$$\text{Student's } t\text{-Interval (unknown } \sigma \text{):} \quad \bar{x} \pm t_{\alpha/2,\; n-1}\frac{s}{\sqrt{n}}$$

### Why We Need It & How It Helps
A point estimate alone hides sample uncertainty: `52%` conversion from `n = 25` users vs `n = 25,000` users are completely different levels of evidence.
- **Correct Frequentist Meaning:** A 95% confidence interval does *not* mean "95% chance the true $\mu$ moved into this interval." True $\mu$ is fixed; rather, **the estimation procedure captures $\mu$ in ~95 out of every 100 repeated random samples!**

```text
Sample 1:  |----●----|     Captures True μ = 50 (Green)
Sample 2:      |----●----| Captures True μ = 50 (Green)
Sample 3: |---●---|   |    Misses True μ = 50 (~5% of intervals)
                      μ = 50
```

---

## 4. Python Examples (`scipy.stats`)

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(7)
samples = rng.normal(loc=50, scale=12, size=25)

# 1. Student-t 95% Confidence Interval (unknown population sigma)
ci_95 = stats.t.interval(0.95, df=len(samples) - 1, loc=np.mean(samples), scale=stats.sem(samples))
print(f"Sample Mean={samples.mean():.2f}, 95% Student-t CI=[{ci_95[0]:.2f}, {ci_95[1]:.2f}]")

# 2. MLE Parameter Fitting with scipy.stats.<dist>.fit()
exp_data = rng.exponential(scale=4.5, size=500)
_, scale_hat = stats.expon.fit(exp_data, floc=0)
print(f"Exponential MLE scale={scale_hat:.3f} vs Sample Mean={exp_data.mean():.3f}")

# 3. Verify Frequentist 95% Coverage Across 1,000 Experiments
true_mu, hits = 50.0, 0
for _ in range(1000):
    draw = rng.normal(true_mu, 12.0, size=25)
    lo, hi = stats.t.interval(0.95, df=24, loc=draw.mean(), scale=stats.sem(draw))
    if lo <= true_mu <= hi:
        hits += 1
print(f"Empirical Coverage (1,000 trials): {hits / 1000:.3f}")
```

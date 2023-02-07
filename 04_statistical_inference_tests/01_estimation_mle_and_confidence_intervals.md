# 04.1 · Estimation Theory, Maximum Likelihood (MLE) & Confidence Intervals

How do we turn a finite dataset into reliable estimates and honest uncertainty bounds?

---

## 1. Properties of Good Point Estimators (`θ̂`)

- **Unbiasedness:** $E[\hat{\theta}] = \theta$ (e.g., $\bar{X}$ is unbiased for $\mu$; $s^2$ with `ddof=1` is unbiased for $\sigma^2$).
- **Consistency:** As $n \to \infty$, $\hat{\theta}_n \xrightarrow{p} \theta$.
- **Efficiency:** Between two unbiased estimators, the one with **smaller variance** is preferred (e.g., sample Mean has lower variance than sample Median on Normal data, whereas Median wins on heavy-tailed Laplace/Cauchy data).
- **Mean Squared Error (`MSE`) Decomposition:** $\text{MSE}(\hat{\theta}) = \text{Var}(\hat{\theta}) + [\text{Bias}(\hat{\theta})]^2$.

---

## 2. Method of Moments vs Maximum Likelihood Estimation (`MLE`)

- **Method of Moments (MoM):** Equate theoretical moments (`E[X]`, `E[X²]`) to sample moments (`x̄`, `mean(x²)`).
- **Maximum Likelihood Estimation (`MLE`):** Choose parameters `θ` maximizing the joint log-likelihood of observing the actual dataset:
  $$\hat{\theta}_{\text{MLE}} = \arg\max_{\theta} \sum_{i=1}^n \log f(x_i \mid \theta)$$
  *(In `scipy.stats`, calling `dist.fit(data)` automatically solves MLE numerically or analytically!)*

---

## 3. Confidence Intervals (`z` vs `Student-t` Intervals)

- **True Meaning (Frequentist):** A 95% confidence interval does *not* mean "95% probability `μ` moved inside my fixed interval." Rather, the **procedure** captures fixed unknown `μ` in `95%` of repeated random samples!
- **Normal `z`-Interval (known `σ` or large `n` proportion):**
  $$\bar{x} \pm z_{\alpha/2}\frac{\sigma}{\sqrt{n}}, \qquad \hat{p} \pm z_{\alpha/2}\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}$$
- **Student's `t`-Interval (unknown `σ`):**
  $$\bar{x} \pm t_{\alpha/2,\; n-1}\frac{s}{\sqrt{n}}$$

---

## 4. Python Examples (`scipy.stats`, `scipy.optimize`)

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(7)
samples = rng.normal(loc=50, scale=12, size=25)

# 1. Student-t 95% Confidence Interval (unknown sigma)
ci_95 = stats.t.interval(0.95, df=len(samples) - 1, loc=np.mean(samples), scale=stats.sem(samples))
print(f"Sample Mean={samples.mean():.2f}, 95% Student-t CI=[{ci_95[0]:.2f}, {ci_95[1]:.2f}]")

# 2. MLE Parameter Fitting with scipy.stats.<dist>.fit()
exp_data = rng.exponential(scale=4.5, size=500)  # true lambda = 1/4.5
loc_hat, scale_hat = stats.expon.fit(exp_data, floc=0)  # MLE estimate of 1/lambda = sample mean!
print(f"Expon MLE scale={scale_hat:.3f} vs Sample Mean={exp_data.mean():.3f}")

# 3. Verify Frequentist 95% CI Coverage Across 1,000 Experiments
true_mu = 50.0
hits = 0
for _ in range(1000):
    draw = rng.normal(true_mu, 12.0, size=25)
    lo, hi = stats.t.interval(0.95, df=24, loc=draw.mean(), scale=stats.sem(draw))
    if lo <= true_mu <= hi:
        hits += 1
print(f"Empirical Coverage across 1000 random samples: {hits / 1000:.3f} (expected ~0.950)")
```

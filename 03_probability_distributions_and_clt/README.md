# 03 · Probability Distributions, LLN & Central Limit Theorem (`scipy.stats`)

Every `scipy.stats` distribution exposes a consistent API: `.pmf()` / `.pdf()`, `.cdf()` (cumulative probability), `.ppf()` (inverse CDF / percentile), `.rvs()` (random sampling), `.mean()`, `.var()`, and `.std()`.

---

## 1. Key Discrete Distributions (With Formulas & Real-Life Uses)

| Distribution | PMF Formula | Mean & Variance | When Used in Real Life |
|---|---|---|---|
| **Bernoulli(`p`)** | $p^x(1-p)^{1-x}$ | $\mu=p$, $\sigma^2=p(1-p)$ | Single ad click (1/0), email bounce, coin flip |
| **Binomial(`n, p`)** | $\binom{n}{k}p^k(1-p)^{n-k}$ | $\mu=np$, $\sigma^2=np(1-p)$ | Counting defectives in a 50-unit batch, # purchases across `n` site users |
| **Geometric(`p`)** | $(1-p)^{k-1}p$ | $\mu=1/p$, $\sigma^2=\frac{1-p}{p^2}$ | Number of retries until first successful API call or sales signup |
| **Poisson(`λ`)** | $\frac{e^{-\lambda}\lambda^k}{k!}$ | $\mu=\lambda$, $\sigma^2=\lambda$ | Support tickets per hour, server 500 errors/min, hospital arrivals/day |
| **Hypergeometric(`M, K, N`)** | $\frac{\binom{K}{k}\binom{M-K}{N-k}}{\binom{M}{N}}$ | $\mu=N\frac{K}{M}$ | Quality audit without replacement from a finite warehouse lot |

```python
from scipy import stats

# Binomial example: 20 users visit checkout, conversion rate p = 0.25
binom_rv = stats.binom(n=20, p=0.25)
print("Binomial Mean/SD:", binom_rv.mean(), binom_rv.std())
print("P(exactly 5 convert):", round(binom_rv.pmf(5), 4))
print("P(>= 8 convert):", round(1.0 - binom_rv.cdf(7), 4))

# Poisson example: lambda = 4.5 tickets/hour
pois_rv = stats.poisson(mu=4.5)
print("Poisson P(<= 3 tickets):", round(pois_rv.cdf(3), 4))
```

---

## 2. Key Continuous Distributions (With Formulas & Real-Life Uses)

| Distribution | Mean & Variance | When Used in Real Life |
|---|---|---|
| **Uniform(`a, b`)** | $\frac{a+b}{2}$, $\frac{(b-a)^2}{12}$ | Waiting time for a shuttle every `b-a` mins; random sampling seeds |
| **Normal(`μ, σ`) / Z(`0,1`)** | $\mu$, $\sigma^2$ | Heights, tolerances, measurement error, CLT sample means, z-scores |
| **Exponential(`λ`)** | $1/\lambda$, $1/\lambda^2$ | Continuous time between Poisson arrivals, hardware time-to-failure |
| **Student's `t(ν)`** | $0$, $\frac{\nu}{\nu-2}$ (`ν>2`) | Comparing means when sample size is small and population `σ` is unknown |
| **Chi-Square(`k`)** | $k$, $2k$ | Testing categorical counts vs expected proportions (`χ²` tests) |
| **`F(d₁, d₂)`** | $\frac{d_2}{d_2-2}$ (`d₂>2`) | Comparing variance between `k` groups in One-Way ANOVA |
| **Beta(`α, β`)** | $\frac{\alpha}{\alpha+\beta}$ | Bayesian conversion rate priors on `[0, 1]` |
| **Cauchy(`x₀, γ`)** | **Mean = Undefined! Var = ∞** | **Famous CLT Exception!** Resonance physics & `Z₁/Z₂` ratios — averages NEVER converge! |

```python
import numpy as np
from scipy import stats

# Normal & Student-t 95% critical values
print("Z 97.5% cutoff:", round(stats.norm.ppf(0.975), 3))    # 1.960
print("t(df=10) cutoff:", round(stats.t.ppf(0.975, df=10), 3))  # 2.228 (wider due to heavier tails)

# Exponential time between events (mean = 5 min -> scale=5)
exp_rv = stats.expon(scale=5.0)
print("P(wait <= 3 min):", round(exp_rv.cdf(3.0), 4))

# CLT holds for Exponential, FAILS for Cauchy(0, 1)!
rng = np.random.default_rng(1)
exp_means = [rng.exponential(scale=1.0, size=1000).mean() for _ in range(500)]
cauchy_means = [rng.standard_cauchy(size=1000).mean() for _ in range(500)]
print(f"Exp(1) CLT SE (n=1000): {np.std(exp_means):.4f}")       # ~0.0316 (1/sqrt(1000))
print(f"Cauchy CLT spread (n=1000): {np.std(cauchy_means):.2f}") # wildly erratic / huge!
```

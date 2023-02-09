# 03.2 · Key Continuous Distributions + Cauchy CLT Exception (`scipy.stats`)

Continuous variables take uncountably many values along intervals (`[-∞, ∞]`, `[0, ∞]`, or `[0, 1]`). Probabilities come from integrating the PDF (`cdf(b) - cdf(a)`), never `pdf(x)` directly.

---

## 1. Continuous Distributions Reference Table & Family Relationships

```mermaid
flowchart LR
    B["Bernoulli / Binomial"] --> P["Poisson"]
    P <--> E["Exponential (wait time 1 arrival)"]
    E --> G["Gamma (wait time k arrivals)"]
    E --> W["Weibull (aging / reliability)"]
    G --> Beta["Beta (proportions on [0,1])"]
    P --> N["Normal (Gaussian)"]
    N --> LN["Log-Normal (exp(Normal))"]
    N --> T["Student's t"]
    N --> C2["Chi-Squared"]
    C2 --> G
```

| Distribution | Support | Mean / Variance | Real-World Applications |
|---|---|---|---|
| **Uniform(`a, b`)** | `[a, b]` | $\frac{a+b}{2}$, $\frac{(b-a)^2}{12}$ | Waiting for a shuttle arriving every 10 mins; random PRNG seeds |
| **Normal(`μ, σ`) / Z(`0, 1`)** | `(-∞, ∞)` | $\mu$, $\sigma^2$ | Measurement errors, biological heights, CLT sample means, z-scores |
| **Log-Normal(`μ, σ`)** | `(0, ∞)` | $e^{\mu+\sigma^2/2}$, $(e^{\sigma^2}-1)e^{2\mu+\sigma^2}$ | Stock prices, incomes, file sizes, long-tail API latencies ($e^X$ where $X\sim\mathcal{N}$) |
| **Exponential(`λ`)** | `[0, ∞)` | $1/\lambda$, $1/\lambda^2$ | Waiting time between Poisson arrivals, time-to-failure |
| **Gamma(`k, θ`)** | `[0, ∞)` | $k\theta$, $k\theta^2$ | Total time until $k$ Poisson arrivals (`k=1` → Exp; half-integer → `χ²`), rainfall & claim sizes |
| **Weibull(`k, λ`)** | `[0, ∞)` | $\lambda \Gamma(1+1/k)$ | Survival/reliability wear-out (`k>1` failure rises with age; `k=1` → Exp) & wind speeds |
| **Student's `t(ν)`** | `(-∞, ∞)` | $0$, $\frac{\nu}{\nu-2}$ (`ν>2`) | Sample mean inference when `σ` is unknown & `n` is small (`t`-tests) |
| **Chi-Square(`k`)** | `[0, ∞)` | $k$, $2k$ | Variance inference, Goodness-of-Fit & Independence tests |
| **`F(d₁, d₂)`** | `[0, ∞)` | $\frac{d_2}{d_2-2}$ (`d₂>2`) | Comparing variance ratios between 3+ groups (One-Way ANOVA) |
| **Beta(`α, β`)** | `[0, 1]` | $\frac{\alpha}{\alpha+\beta}$ | Bayesian conversion rates & probabilities on `[0, 1]` |
| **Cauchy(`x₀, γ`)** | `(-∞, ∞)` | **Undefined / ∞** | **Famous CLT Exception!** Resonance & `Z₁/Z₂` ratios |

---

## 2. Detailed Python & `scipy.stats` Examples

```python
import numpy as np
from scipy import stats

# 1. Normal & Standard Normal Z (68-95-99.7 rule & critical cutoffs)
z_dist = stats.norm(loc=0, scale=1)
print("Z P(-1 <= Z <= 1):", round(z_dist.cdf(1) - z_dist.cdf(-1), 4))    # 0.6827
print("Z 95% two-sided critical:", round(z_dist.ppf(0.975), 4))          # 1.9600

# 2. Uniform(a=2, b=8) -> scipy uses (loc=a, scale=b-a)
unif = stats.uniform(loc=2, scale=6)
print("Uniform(2,8) Mean & SD:", unif.mean(), round(unif.std(), 4))

# 3. Exponential(rate lam=0.2/min -> mean wait = 5 min -> scipy scale = 1/lam = 5)
wait = stats.expon(scale=5.0)
print("P(wait > 10 mins):", round(wait.sf(10.0), 4))                     # e^-2 = 0.1353

# 4. Student-t vs Z at small df=5 vs df=100
print("t(df=5)   97.5% cutoff:", round(stats.t.ppf(0.975, df=5), 3))    # 2.571 (much wider!)
print("t(df=100) 97.5% cutoff:", round(stats.t.ppf(0.975, df=100), 3))  # 1.984 (~Normal)

# 5. Chi-Square (df=3) & F-distribution (d1=4, d2=20) upper 5% critical thresholds
print("Chi2(df=3) p<0.05 cutoff:", round(stats.chi2.ppf(0.95, df=3), 3))     # 7.815
print("F(4, 20)   p<0.05 cutoff:", round(stats.f.ppf(0.95, dfn=4, dfd=20), 3))  # 2.866

# 6. Beta(alpha, beta): A/B testing conjugate posterior after 12 clicks in 100 views (+ Beta(2, 8) prior)
posterior_ctr = stats.beta(a=2 + 12, b=8 + 88)
print("Posterior mean CTR:", round(posterior_ctr.mean(), 4), "95% CrI:", np.round(posterior_ctr.interval(0.95), 4))

# 7. Log-Normal, Gamma & Weibull in scipy.stats
ln_rv = stats.lognorm(s=0.5, scale=np.exp(0.5))
gam_rv = stats.gamma(a=3.0, scale=1.5)         # k=3 arrivals, mean wait 1.5 each
weib_rv = stats.weibull_min(c=2.0, scale=3.0)  # c>1 aging wear-out reliability
print("LogNormal Mean:", round(ln_rv.mean(), 2), "| Gamma Mean:", gam_rv.mean(), "| Weibull Mean:", round(weib_rv.mean(), 2))

# 8. Cauchy(0, 1) — CLT Exception! Ratios Z1 / Z2 follow Cauchy: infinite variance!
print("Cauchy Median & IQR:", stats.cauchy.median(), stats.cauchy.ppf(0.75) - stats.cauchy.ppf(0.25))
# Note: stats.cauchy.mean() / var() are nan because the integral diverges!
```

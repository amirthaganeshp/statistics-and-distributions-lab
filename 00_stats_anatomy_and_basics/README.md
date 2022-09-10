# 00 · Anatomy of Statistics & Probability Distributions

```text
Population (True Parameters: μ, σ, p)
   │
   ├── Random Sample (x₁, x₂, ..., xₙ)
   │     ├── Descriptive Summary: Mean (x̄), Median, Mode, Variance (s²), IQR
   │     └── Distribution Fit: Discrete (Binomial, Poisson) or Continuous (Normal, Exp, t, χ², Beta)
   │
   └── Statistical Inference
         ├── Central Limit Theorem: x̄ ~ Normal(μ, σ/√n) as n grows
         ├── Confidence Interval: x̄ ± z* · (s / √n)
         ├── Hypothesis Test: H₀ vs H₁ -> Test Statistic -> p-value vs α (Type I / II errors)
         └── Bayesian Update: Posterior ∝ Likelihood × Prior
```

## Quick Reference: Which Distribution When?

| Distribution | Type | Support | Mean / Variance | Real-World Use |
|---|---|---|---|---|
| **Bernoulli(`p`)** | Discrete | `{0, 1}` | `p`, `p(1-p)` | Single coin flip / ad click |
| **Binomial(`n, p`)** | Discrete | `0..n` | `np`, `np(1-p)` | Successes in `n` independent trials |
| **Geometric(`p`)** | Discrete | `1, 2, ...` | `1/p`, `(1-p)/p²` | Trials until first success |
| **Poisson(`λ`)** | Discrete | `0, 1, ...` | `λ`, `λ` | Rare event counts per fixed window |
| **Uniform(`a, b`)** | Continuous | `[a, b]` | `(a+b)/2`, `(b-a)²/12` | Equally likely values in an interval |
| **Normal(`μ, σ`)** | Continuous | `(-∞, ∞)` | `μ`, `σ²` | Measurement noise, sample means (CLT) |
| **Exponential(`λ`)** | Continuous | `[0, ∞)` | `1/λ`, `1/λ²` | Waiting time between Poisson arrivals |
| **Student's `t(ν)`** | Continuous | `(-∞, ∞)` | `0` (`ν>1`), `ν/(ν-2)` | Small-sample mean inference (`σ` unknown) |
| **Chi-Square(`k`)** | Continuous | `[0, ∞)` | `k`, `2k` | Goodness-of-fit, variance tests |
| **Beta(`α, β`)** | Continuous | `[0, 1]` | `α/(α+β)` | Prior/posterior for conversion rates `p` |

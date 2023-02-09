# 02.1 · Data Taxonomy, Sampling Design, Biases & Simpson's Paradox

Before computing any average or hypothesis test, you must verify how each column is measured and whether the sample represents the target population without confounding.

---

## 1. Data Measurement Scales

| Scale | Category | Valid Math | Zero Meaning | Real Examples |
|---|---|---|---|---|
| **Nominal** | Qualitative | Counts, Mode, Chi-Square | N/A | Country, browser, payment method |
| **Ordinal** | Qualitative | Median, Percentiles, Spearman, Mann-Whitney | N/A | NPS tier (`Low/Med/High`), Star rating 1–5 |
| **Binary** | Qualitative | Proportion `p`, Bernoulli, Logistic | Absent (`0`) vs Present (`1`) | Spam/Ham, Churned/Retained |
| **Discrete** | Quantitative | Addition, Mean, Poisson/Binomial | True zero counts | Support tickets, cart items |
| **Interval** | Quantitative | `+`, `−`, Mean, SD (NO ratios!) | Arbitrary zero | Temperature `°C`/`°F`, calendar year |
| **Ratio** | Quantitative | `+`, `−`, `×`, `÷`, CV, Geometric Mean | True absence (`0`) | Latency (`ms`), revenue (`$`), weight (`kg`) |

---

## 2. Sampling Strategies & Common Biases

| Method | Mechanism | Bias / Variance Tradeoff |
|---|---|---|
| **Simple Random (SRS)** | Every item chosen with equal chance `1/N` | Unbiased baseline; may miss tiny subgroups |
| **Stratified Sampling** | Split into strata (e.g. region/tier), sample within each | Unbiased + **lowest variance** |
| **Cluster Sampling** | Sample whole intact groups (cities/schools), survey all inside | Cheap logistics; higher cluster variance |
| **Systematic Sampling** | Take every `k`-th record after random start | Easy on logs; fails if period aligns with weekly cycle! |
| **Convenience / Survivorship** | Sample easy rows or only active survivors | **Severe selection bias** (classic WWII bomber armor lesson) |

### Simpson's Paradox
An aggregate percentage reverses every underlying subgroup conclusion because of a confounding group-assignment imbalance. Always stratify before trusting aggregate conversion rates!

---

## 3. Survey Sample Size Calculator (Cochran + Finite Population Correction)

### What It Means & Why We Need It
When designing a survey or audit for a finite organization/user base of size $N$, choosing too small a sample leaves the margin of error ($\pm e$) too wide, while surveying far past the plateau wastes budget. First compute the infinite-population Cochran sample size $n_0$, then shrink it for finite population $N$:

$$n_0 = \frac{z^2 \, p(1 - p)}{e^2}, \qquad n = \frac{n_0}{1 + \frac{n_0 - 1}{N}}$$

*(Use $p = 0.50$ whenever historical rate is unknown, because $p(1-p) = 0.25$ gives the worst-case maximum sample size! At 95% confidence `z=1.96` and `±5%` error, `n₀ = 385` — meaning a survey of 385 works almost equally well for a city of 50,000 or a country of 50,000,000!)*

```python
import math


def survey_sample_size(pop_n: int, confidence_z: float = 1.96, moe: float = 0.05, p: float = 0.5) -> dict[str, int]:
    """Cochran infinite-population n0 and finite-population-corrected survey size n."""
    n0 = (confidence_z**2 * p * (1.0 - p)) / (moe**2)
    n_adj = n0 / (1.0 + (n0 - 1.0) / pop_n)
    return {"unlimited_n0": math.ceil(n0), "adjusted_n": min(pop_n, math.ceil(n_adj))}


for pop in (200, 1_000, 10_000, 1_000_000):
    print(f"Pop N={pop:9,d} -> {survey_sample_size(pop)}")
```

---

## 4. Python Sampling & Simpson's Paradox Examples

```python
import numpy as np
import pandas as pd

# 1. Stratified vs SRS vs Convenience Bias on Synthetic 3-Stratum Population (True Mean = 75)
rng = np.random.default_rng(42)
pop = np.concatenate([rng.normal(55, 6, 400), rng.normal(75, 6, 400), rng.normal(95, 6, 400)])

srs_mean = rng.choice(pop, size=120, replace=False).mean()
strat_mean = np.concatenate([
    rng.choice(pop[:400], 40, replace=False),
    rng.choice(pop[400:800], 40, replace=False),
    rng.choice(pop[800:], 40, replace=False),
]).mean()
conv_mean = pop[:120].mean()  # Convenience sample stuck in lowest stratum!
print(f"True={pop.mean():.2f} | Stratified={strat_mean:.2f} | SRS={srs_mean:.2f} | Convenience={conv_mean:.2f}")

# 2. Simpson's Paradox in pandas: Treatment B wins inside BOTH subgroups, loses overall!
df = pd.DataFrame({
    "severity": ["Mild", "Mild", "Severe", "Severe"],
    "treatment": ["A", "B", "A", "B"],
    "recovered": [81, 19, 4, 24],
    "total": [90, 20, 20, 80],
})
df["rate"] = df["recovered"] / df["total"]
agg = df.groupby("treatment")[["recovered", "total"]].sum()
agg["overall_rate"] = agg["recovered"] / agg["total"]
print("\nBy Stratum:\n", df[["severity", "treatment", "rate"]])
print("\nAggregated Overall (Reversed!):\n", agg[["overall_rate"]])
```

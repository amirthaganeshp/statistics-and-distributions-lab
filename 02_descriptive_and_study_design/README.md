# 02 · Descriptive Statistics, Data Taxonomy & Study Design (Data → Model)

Descriptive statistics summarizes observed data (center, spread, relative standing, shape) while Study Design protects conclusions from sampling bias and confounding.

---

## 1. Data Taxonomy & Measurement Scales

| Category | Type | Properties & Valid Operations | Examples |
|---|---|---|---|
| **Qualitative (Categorical)** | **Nominal** | Unordered labels (`=`, `≠`, Mode) | Country, browser type, blood group |
| **Qualitative (Categorical)** | **Ordinal** | Ranked categories without equal spacing (`<`, `>`, Median) | T-shirt size (`S < M < L`), Likert 1–5 |
| **Qualitative (Categorical)** | **Binary** | Exactly 2 mutually exclusive states | Spam/Ham (`1/0`), Clicked/Ignored |
| **Quantitative (Numerical)** | **Discrete** | Countable integers | Orders/day, website bugs |
| **Quantitative (Numerical)** | **Continuous (Interval)** | Meaningful differences, **arbitrary zero** (ratios invalid!) | °C temperature, calendar year |
| **Quantitative (Numerical)** | **Continuous (Ratio)** | Meaningful differences AND **true zero** (`2×` is valid) | Salary ($), weight (kg), latency (ms) |

---

## 2. Sampling Design, Bias & Simpson's Paradox

- **Simple Random Sampling (SRS):** Every unit has equal selection probability (`1/N`).
- **Stratified Sampling:** Divide population into homogeneous strata (region, age group), sample proportionally within each → sharply lowers estimator variance.
- **Cluster Sampling:** Randomly sample whole intact groups (e.g. entire schools/zip codes) → cheaper fieldwork, higher variance.
- **Systematic Sampling:** Pick every `k`-th unit after a random start. Watch out for hidden periodicity!
- **Convenience / Survivorship Bias:** Selecting easy-to-reach respondents or only surviving entities severely skews estimates.
- **Simpson's Paradox:** When a confounding variable reverses a trend after aggregating subgroups (e.g., Treatment B beats A in *both* Mild and Severe groups separately, yet looks worse overall if B mostly received Severe cases).

```python
import numpy as np

rng = np.random.default_rng(42)
# Population of 3 strata around mean 75.0
pop = np.concatenate([rng.normal(55, 6, 400), rng.normal(75, 6, 400), rng.normal(95, 6, 400)])

srs_sample = rng.choice(pop, size=90, replace=False)
strat_sample = np.concatenate([
    rng.choice(pop[:400], 30, replace=False),
    rng.choice(pop[400:800], 30, replace=False),
    rng.choice(pop[800:], 30, replace=False),
])
print(f"True Mean: {pop.mean():.2f} | SRS: {srs_sample.mean():.2f} | Stratified: {strat_sample.mean():.2f}")
```

---

## 3. Central Tendency, Dispersion, MAD, Skewness, Kurtosis & Control Limits

### Central Tendency
- **Arithmetic Mean:** $\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i$ (pulled strongly by outliers).
- **Median:** Middle value (50th percentile; robust to extreme outliers).
- **Mode:** Most frequent observation (handles categorical data & multimodality).

### Dispersion & Robust Control Limits
- **Sample Variance (`s²`) & Std Dev (`s`):** $s^2 = \frac{1}{n-1}\sum (x_i - \bar{x})^2$, $s = \sqrt{s^2}$ (`ddof=1`).
- **Median Absolute Deviation (`MAD`):** $\text{MAD} = \text{median}(|x_i - \text{median}(x)|)$. Unlike `s`, a single extreme outlier cannot blow up `MAD` control limits (`Median ± k·MAD`)!
- **IQR:** $Q_3 - Q_1$ (middle 50% spread).
- **Coefficient of Variation (`CV`):** $(s / |\bar{x}|) \times 100\%$ for scale-free comparison.

### Shape & Distribution Tails
- **Skewness (`γ₁`):** Positive (`> 0`) = long right tail (`Mean > Median`); Negative (`< 0`) = long left tail (`Mean < Median`).
- **Excess Kurtosis (`γ₂`):** `> 0` (leptokurtic, heavy tails/outliers vs Normal `0`); `< 0` (platykurtic, flat).

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(7)
data = np.append(rng.normal(50, 8, 97), [125.0, 130.0, 140.0])  # Right-skewed w/ outliers

mean = np.mean(data)
median = np.median(data)
mode_res = stats.mode(np.round(data), keepdims=False)
sd = np.std(data, ddof=1)
mad_median = stats.median_abs_deviation(data, scale=1.0)
iqr = stats.iqr(data)
skewness = stats.skew(data, bias=False)
excess_kurt = stats.kurtosis(data, fisher=True, bias=False)

# Control limits: Mean +- 2*SD vs Robust Median +- 2*MAD
print(f"Mean={mean:.2f} (SD 2-sigma limits: [{mean - 2*sd:.2f}, {mean + 2*sd:.2f}])")
print(f"Median={median:.2f} (MAD 2-limit: [{median - 2*mad_median:.2f}, {median + 2*mad_median:.2f}])")
print(f"Mode={mode_res.mode}, IQR={iqr:.2f}, Skew={skewness:.2f}, ExcessKurt={excess_kurt:.2f}")
```

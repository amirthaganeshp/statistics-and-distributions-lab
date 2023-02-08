# 03.3 · The Bridge: Law of Large Numbers, Sampling Distributions & Central Limit Theorem

Probability (`Model → Data`) and Statistics (`Data → Model`) intersect here. Even when underlying data looks skewed, uniform, or discrete, **averages (`x̄`)** follow remarkably predictable laws — unless variance is infinite!

---

## 1. Law of Large Numbers (`LLN`)

As sample size $n \to \infty$, the sample mean $\bar{X}_n$ converges in probability toward the true population mean $\mu$:
$$\bar{X}_n \xrightarrow{p} \mu \quad \text{as } n \to \infty$$
*Important contrast:* LLN tells you **where** the average converges ($\mu$), while CLT tells you the **shape** and **spread** of the fluctuations around $\mu$!

---

## 2. Central Limit Theorem (`CLT`) & Standard Error

Given i.i.d. draws $X_1, \dots, X_n$ from **any** distribution with finite mean $\mu$ and finite variance $\sigma^2 < \infty$:
$$\bar{X}_n \;\dot{\sim}\; \mathcal{N}\!\left(\mu,\; \frac{\sigma^2}{n}\right), \qquad \text{Standard Error (SE)} = \frac{\sigma}{\sqrt{n}}$$

- **Why `SE` shrinks as $1/\sqrt{n}$:** To cut your uncertainty (`margin of error`) in **half**, you must collect **$4\times$** the sample size (`n`).
- **How fast convergence happens:**
  - `Uniform` (`[a, b]`): converges by `n ≈ 5–15`!
  - `Exponential` (skewed): needs `n ≈ 30–50` to lose skewness.
  - `Poisson / Binomial` (sparse/discrete): larger `n` cleans out gaps & skew smoothly (`n = 100..10,000`).

- **Variance shrinks cleanly ($\propto 1/n$):**

```text
  n = 1 (Exponential Skew)       n = 30 (CLT Bell)            n = 10,000 (Sharp Needle)
  |####                          |       .***.                  |           ||
  |#######                       |     .*******.                |           ||
  |###########                   |   .***********.              |           ||
  +--------------------->        +--------------------->        +--------------------->
       0   1   2   3                  0   1   2   3                  0   1   2   3
```

---

## 3. When CLT FAILS: The Cauchy(`x₀, γ`) Exception

Why does $\bar{X}_n$ of a Cauchy distribution **never** narrow into a Normal bell curve — even at $n = 10,000$?
- The PDF $f(x) = \frac{1}{\pi(1 + x^2)}$ decays so slowly (`1/x²` tails) that both $\int |x| f(x)dx$ and $\sigma^2 = \infty$ **diverge**.
- Extreme outliers arrive fast enough to overwhelm averaging: in fact, the average $\bar{X}_n$ of $n$ standard Cauchy variables has the **exact same Cauchy(0, 1) distribution** as a single draw ($n = 1$)!

---

## 4. Python Verification (`numpy` + `scipy.stats`)

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(42)

# 1. Watch Exponential(1) sample means turn Normal & tighten as n grows from 1 -> 10,000
for n in (1, 5, 30, 100, 1000, 10_000):
    sample_means = rng.exponential(scale=1.0, size=(2000, n)).mean(axis=1)
    print(
        f"Exp(1) n={n:5d} | Mean={sample_means.mean():.3f} "
        f"| Empirical SE={sample_means.std(ddof=1):.4f} "
        f"| Theo 1/sqrt(n)={1/np.sqrt(n):.4f} "
        f"| Skew={stats.skew(sample_means):+.3f}"
    )

# 2. Contrast with Cauchy(0, 1): sample mean STILL violates CLT even at n = 10,000!
for n in (1, 100, 10_000):
    c_means = rng.standard_cauchy(size=(2000, n)).mean(axis=1)
    q25, q75 = np.percentile(c_means, [25, 75])
    print(f"Cauchy n={n:5d} | Median={np.median(c_means):+.3f} | IQR={q75 - q25:.3f} (stays ~2.0, NEVER shrinks!)")
```

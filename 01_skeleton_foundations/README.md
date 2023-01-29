# Chapter I · The Skeleton: Data Foundations & Study Design

Before running calculations, data must be properly defined, sampled, and structured.

## 1. Data Taxonomy & Measurement Scales

| Family | Subtype | Scale Properties | Examples |
|---|---|---|---|
| **Qualitative (Categorical)** | **Nominal** | Unordered categories | Blood type (`A, B, AB, O`), city |
| **Qualitative (Categorical)** | **Ordinal** | Ordered categories, unequal spacing | Survey (`Low < Med < High`), T-shirt size |
| **Qualitative (Categorical)** | **Binary** | Two mutually exclusive states | `Converted (1) / Not (0)`, `Pass / Fail` |
| **Quantitative (Numerical)** | **Discrete** | Countable integers | Bug count, clicks per day |
| **Quantitative (Numerical)** | **Continuous (Interval)** | Meaningful differences, arbitrary zero | Celsius / Fahrenheit temperature |
| **Quantitative (Numerical)** | **Continuous (Ratio)** | Meaningful ratios, true zero | Latency (ms), revenue (\$), weight |

## 2. Sampling Methods & Study Design
- **Simple Random:** Every unit has equal selection probability.
- **Stratified:** Divide into homogeneous strata (e.g., region), sample proportionally from each (reduces variance!).
- **Cluster:** Sample whole groups/clusters (e.g., schools), observe all inside.
- **Systematic:** Pick every `k`-th unit after a random start.
- **Convenience:** Non-probability sampling of easy-to-reach units (high selection bias).
- **Observational vs. RCT / A/B Test:** Only **Randomized Controlled Trials (RCTs)** balance unobserved confounders via random assignment.

## 3. Bias, Confounding & Simpson's Paradox
- **Selection / Survivorship Bias:** Analyzing only surviving/retained units distorts true averages.
- **Confounding Variable:** A third factor driving both treatment choice and outcome.
- **Simpson's Paradox:** A trend present in every subgroup reverses when subgroups are aggregated (`foundations.simpsons_paradox_demo()`).

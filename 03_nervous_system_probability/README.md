# Chapter III · The Nervous System: Probability & Distributions

The mathematical engine that quantifies uncertainty and connects samples to populations.

## 1. Probability Foundations & Combinatorics
- **Sample Space (`Ω`) & Events:** Mutually exclusive (`P(A ∩ B) = 0`) vs. Independent (`P(A ∩ B) = P(A)P(B)`).
- **Conditional Probability & Bayes:** `P(A|B) = P(A ∩ B) / P(B)`, Law of Total Probability `P(B) = Σ P(B|Aᵢ)P(Aᵢ)`, Bayes' Theorem `P(A|B) = P(B|A)P(A) / P(B)`.
- **Combinatorics:** Permutations `P(n, k) = n! / (n-k)!` (order matters) vs. Combinations `C(n, k) = n! / (k!(n-k)!)`.

## 2. Key Distributions Covered
- **Discrete (PMF):** Bernoulli, Binomial, Poisson, Geometric, **Hypergeometric** (sampling without replacement).
- **Continuous (PDF/CDF):** Uniform, Normal (`μ, σ`), **Standard Normal (`Z`)**, Exponential, Student's `t`, Chi-Square (`χ²`), **F-distribution**, Beta.
- **Asymptotic Theory:** **Law of Large Numbers (LLN)** (`x̄ₙ -> μ`) and **Central Limit Theorem (CLT)** (`√n(x̄ₙ - μ)/σ -> N(0, 1)`).

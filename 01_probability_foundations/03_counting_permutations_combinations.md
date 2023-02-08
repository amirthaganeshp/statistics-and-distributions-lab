# 01.3 · Counting: Permutations, Combinations & `scipy.special`

Combinatorics counts how many ways discrete events can occur so exact classical probabilities (`favorable / total`) can be computed without brute-force enumeration.

---

## 1. Fundamental Counting Principle & Factorials

- **Multiplication Rule:** If step 1 has $n_1$ choices and step 2 has $n_2$ choices, together there are $n_1 \times n_2$ ordered pairs.
- **Factorial (`n!`):** Ways to arrange `n` distinct items in sequence (how many ordered permutations exist):

$$n! = n \times (n - 1) \times \dots \times 1, \quad 0! = 1$$

### Why We Need Counting & How It Helps
Whenever events have equally likely outcomes (lottery odds, A/B hashing buckets, sampling batches without replacement, DNA motifs), probability collapses to **Favorable Ways ÷ Total Ways** — preventing off-by-100x errors from mixing ordered sequences (`P(n,r)`) with unordered subsets (`C(n,r)`):

```text
3 Items {A, B, C}, Choose r = 2:
  Ordered Permutations P(3,2) = 6:   AB, BA, AC, CA, BC, CB  (Order Matters!)
  Unordered Combinations C(3,2) = 3: {A,B}, {A,C}, {B,C}     (Divide by 2! duplicates)
```

---

## 2. Permutations (`Order Matters`) vs Combinations (`Order Ignored`)

| Scenario | Formula | Python (`scipy.special`) | Example |
|---|---|---|---|
| **Permutations w/o Replacement (`nPr`)** | $P(n, r) = \frac{n!}{(n-r)!}$ | `special.perm(n, r, exact=True)` | Ranking Gold/Silver/Bronze among 10 runners (`720`) |
| **Permutations WITH Replacement** | $n^r$ | `n ** r` | 4-digit PIN codes using `0–9` (`10,000`) |
| **Combinations w/o Replacement (`nCr`)** | $\binom{n}{r} = \frac{n!}{r!(n-r)!}$ | `special.comb(n, r, exact=True)` | Choosing a 3-person committee from 10 people (`120`) |
| **Combinations WITH Replacement** | $\binom{n + r - 1}{r}$ | `special.comb(n + r - 1, r)` | Distributing 5 identical coins among 3 pockets |
| **Multinomial Partition** | $\frac{n!}{k_1! \, k_2! \dots k_m!}$ | `factorial(n) // prod(factorial(k))` | Distinct arrangements of `"STATISTICS"` |

---

## 3. Python Examples with `scipy.special` & `math`

```python
import math
from collections import Counter
from scipy import special

# 1. Exact Permutations and Combinations for large n (arbitrary precision with exact=True)
n, r = 52, 5
poker_hands = special.comb(n, r, exact=True)
ordered_draws = special.perm(n, r, exact=True)
print(f"Distinct 5-card Poker hands C(52,5): {poker_hands:,}")   # 2,598,960
print(f"Ordered 5-card sequences   P(52,5): {ordered_draws:,}") # 311,875,200

# 2. Exact Hypergeometric probability via combinations:
# Urn has 12 red + 8 blue balls (20 total). Draw 5 without replacement: P(exactly 3 red)?
fav = special.comb(12, 3, exact=True) * special.comb(8, 2, exact=True)
tot = special.comb(20, 5, exact=True)
print(f"P(3 red in 5 draws) = {fav}/{tot} = {fav / tot:.4f}")

# 3. Multinomial arrangements of a word with repeated letters ("STATISTICS")
word = "STATISTICS"
counts = Counter(word)
denom = math.prod(math.factorial(c) for c in counts.values())
arrangements = math.factorial(len(word)) // denom
print(f"Unique arrangements of '{word}': {arrangements:,}")  # 50,400
```

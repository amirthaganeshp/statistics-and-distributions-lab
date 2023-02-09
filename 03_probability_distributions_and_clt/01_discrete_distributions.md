# 03.1 · Key Discrete Distributions (PMFs, Formulas, Real-Life Uses & `scipy.stats`)

Discrete distributions model countable integer outcomes (`0, 1, 2, ...`). In `scipy.stats`, use `.pmf(k)`, `.cdf(k)`, `.sf(k)` (`1 - cdf`, exact right-tail), `.ppf(q)`, and `.rvs(size=...)`.

---

## 1. Decision Flowchart & Why Each Distribution Matters

```mermaid
flowchart TD
    Q["Discrete Integer Count Question"]
    One["1 Trial (0/1)?"] -->|Yes| B1["Bernoulli(p): Click or Bounce"]
    Fixed["Fixed n Independent Trials?"] -->|Yes| B2["Binomial(n, p): Defects in QA Batch"]
    First["Trials Until 1st Success?"] -->|Yes| G1["Geometric(p): API Retries (r=1)"]
    NegB["Failures Before r Successes?"] -->|Yes| NB["Negative Binomial(r, p): Generalized Geometric"]
    Rate["Events in Time/Space at Rate λ?"] -->|Yes| P1["Poisson(λ): Support Tickets/hr"]
    NoRep["Draws WITHOUT Replacement from Finite Lot M?"] -->|Yes| H1["Hypergeometric(M, K, N): Audit Sample"]
    Q --> One
    Q --> Fixed
    Q --> First
    Q --> NegB
    Q --> Rate
    Q --> NoRep
    B1 --> B2
    B1 --> G1
    G1 <--> NB
    B2 <--> NB
    B2 --> P1
```

---

## 2. Deep Dive & `scipy.stats` Code for Each Distribution

### 1) Bernoulli(`p`)
- **Formula:** $P(X = x) = p^x (1-p)^{1-x}$ for $x \in \{0, 1\}$. `E[X] = p`, `Var(X) = p(1-p)`.
- **Real-Life Use:** One user clicking an ad (`1` vs `0`), single pass/fail unit test, single email spam label.

### 2) Binomial(`n, p`)
- **Formula:** $P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}$, `E[X] = np`, `Var(X) = np(1-p)`.
- **Real-Life Use:** Defective chips in a 50-unit QA lot, A/B conversions across `n = 1,000` visitors, multiple-choice random guesses.

```python
from scipy import stats

# Quality Control: 50 parts produced, historical defect rate p = 0.03
lot = stats.binom(n=50, p=0.03)
print("Binomial E[X], SD:", lot.mean(), round(lot.std(), 3))
print("P(exactly 2 defects):", round(lot.pmf(2), 4))
print("P(>= 4 defects, sf(3)):", round(lot.sf(3), 4))  # 1 - cdf(3)
```

### 3) Geometric(`p`)
- **Formula:** $P(X = k) = (1-p)^{k-1} p$ for $k = 1, 2, \dots$. `E[X] = 1/p`, `Var(X) = (1-p)/p²`.
- **Real-Life Use:** Number of sales calls until the first customer signup; API retry attempts until `200 OK`; rolls until rolling a `6`.
- **Memoryless Property:** If the first 5 calls fail, expected remaining calls is *still* `1/p`!

```python
retries = stats.geom(p=0.25)
print("Expected attempts until 1st success:", retries.mean())     # 4.0
print("P(succeed on or before attempt 3):", round(retries.cdf(3), 4))
```

### 4) Poisson(`λ`)
- **Formula:** $P(X = k) = \frac{e^{-\lambda}\lambda^k}{k!}$ for $k = 0, 1, 2, \dots$. `E[X] = λ`, `Var(X) = λ`.
- **Real-Life Use:** Server `500` errors per minute, support tickets per hour, ER arrivals per shift, defects per km of fiber cable.
- *(Binomial limit as $n \to \infty, p \to 0$ with $np = \lambda$ held fixed!)*

```python
tickets = stats.poisson(mu=4.5)  # Average 4.5 support tickets/hour
print("P(exactly 4 tickets):", round(tickets.pmf(4), 4))
print("P(surge >= 8 tickets):", round(tickets.sf(7), 4))
```

### 5) Hypergeometric(`M, K, N`)
- **Formula:** $P(X = k) = \frac{\binom{K}{k}\binom{M-K}{N-k}}{\binom{M}{N}}$, `E[X] = N(K/M)`, `Var = N(K/M)(1-K/M)(M-N)/(M-1)`.
- **Real-Life Use:** Auditing `N` invoices **without replacement** from `M = 200` total invoices containing `K = 15` errors; card games; Fisher's Exact Test foundation.

```python
# M=200 invoices total, K=15 invalid, sample N=20 without replacement
audit = stats.hypergeom(M=200, n=15, N=20)
print("P(catch >= 1 invalid invoice):", round(audit.sf(0), 4))
```

### 6) Negative Binomial(`r, p`)
- **Formula:** $P(X = k) = \binom{k + r - 1}{k} p^r (1 - p)^k$ failures before reaching $r$ successes. `E[X] = r(1-p)/p`, `Var(X) = r(1-p)/p²`. *(Notice `r = 1` reduces directly to Geometric!)*
- **Real-Life Use:** Sales outreach calls until closing `r = 5` deals; count data with **overdispersion** (variance > mean, where Poisson fails!).

```python
# Negative Binomial: sales calls failing before closing r=3 deals when p=0.40 per call
nb = stats.nbinom(n=3, p=0.40)
print("NegBin Expected failed calls:", nb.mean(), "P(<= 4 failures):", round(nb.cdf(4), 4))
```

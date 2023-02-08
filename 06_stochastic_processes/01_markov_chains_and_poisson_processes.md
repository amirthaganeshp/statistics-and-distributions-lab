# 06.1 · Markov Chains & Poisson Arrival Processes

---

## 1. Discrete-Time Markov Chains (`P(Xₜ₊₁ | Xₜ)`)

### What It Means
A Markov Chain transitions step-by-step across a finite set of states where **the future depends ONLY on the present state, never on past history** (the *Markov Property*):

$$P(X_{t+1} = j \mid X_t = i, X_{t-1}, \dots, X_0) = P(X_{t+1} = j \mid X_t = i) = P_{ij}$$

Every row of the **Transition Matrix** $P$ sums to `1.0`. After $k$ steps, state probabilities evolve via matrix power $P^k$, often settling into a unique **Stationary Distribution** $\pi$ satisfying $\pi P = \pi$.

### Why We Need It & How It Helps
Real systems rarely draw independent rows: a customer's tier *this month* depends strongly on last month (`Trial → Paid → Churned`). Markov models let teams compute **long-run Customer Lifetime Value (`LTV`), PageRank web importance, speech/text token probabilities, and MCMC Bayesian samplers!**

```mermaid
stateDiagram-v2
    [*] --> Trial
    Trial --> Paid : "0.35 (Convert)"
    Trial --> Churned : "0.25 (Drop)"
    Trial --> Trial : "0.40 (Stay Trial)"
    Paid --> Paid : "0.88 (Retain)"
    Paid --> Churned : "0.12 (Cancel)"
    Churned --> Paid : "0.08 (Win-back)"
    Churned --> Churned : "0.92 (Inactive)"
```

---

## 2. Continuous-Time Poisson Processes & Queues

### What It Means
While a discrete Binomial counts events over fixed buckets, a **Poisson Process** $N(t)$ counts events arriving continuously over time at rate $\lambda > 0$:
1. $N(t) \sim \text{Poisson}(\lambda t)$ (number of requests arriving in $[0, t]$).
2. Waiting time between consecutive arrivals $T_1, T_2, \dots \stackrel{\text{iid}}{\sim} \text{Exponential}(\lambda)$!

```text
Arrivals over continuous time t:
t = 0 ----*-------*--*------------*------*------> (lambda events / sec)
       |<--T1-->| |T2|    T3    |   T4   |   Each gap Ti ~ Exponential(lambda)
```

### Why We Need It & How It Helps
Indispensable for **server autoscale capacity planning, call-center staffing (`M/M/c` queues), hospital triage, and reliability/insurance ruin models**, preventing 503 overload spikes when random bursts cluster together.

---

## 3. Runnable Python Examples (`numpy` & `scipy`)

```python
import numpy as np

# 1. Markov Chain Multi-Step & Stationary Distribution (Trial, Paid, Churned)
states = ["Trial", "Paid", "Churned"]
P = np.array([
    [0.40, 0.35, 0.25],  # From Trial
    [0.00, 0.88, 0.12],  # From Paid
    [0.00, 0.08, 0.92],  # From Churned (win-back = 8%)
])

# Distribution after 6 months starting 100% Trial
v0 = np.array([1.0, 0.0, 0.0])
v6 = v0 @ np.linalg.matrix_power(P, 6)
print("After 6 months:", dict(zip(states, np.round(v6, 4))))

# Exact Stationary Distribution (left eigenvector of P with eigenvalue 1)
eigvals, eigvecs = np.linalg.eig(P.T)
pi = np.real(eigvecs[:, np.isclose(eigvals, 1.0)][:, 0])
pi = pi / pi.sum()
print("Long-Run Stationary Share:", dict(zip(states, np.round(pi, 4))))

# 2. Simulating a Poisson Process via Exponential Inter-Arrival Gaps
rng = np.random.default_rng(42)
lam = 3.0  # 3 API requests per second on average
inter_arrivals = rng.exponential(scale=1.0 / lam, size=100)
arrival_times = np.cumsum(inter_arrivals)
count_first_10s = np.sum(arrival_times <= 10.0)
print(f"Observed arrivals in [0, 10s]: {count_first_10s} (expected = {lam * 10:.1f})")
```

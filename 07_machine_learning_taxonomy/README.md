# 07 · Machine Learning Taxonomy & Exhaustive Methods Reference (Statistical Learning)

Machine Learning extends inferential statistics into algorithmic prediction, pattern discovery, sequential control, and representation learning.

> **Interactive Traditional ML Companion Lab:** [amirthaganeshp.github.io/traditional-ml-visual-lab](https://amirthaganeshp.github.io/traditional-ml-visual-lab/)

---

## 1. Visual Overview: The 5 Broad Types of Machine Learning

```mermaid
flowchart TD
    ML["Machine Learning Paradigms"]
    SUP["1. Supervised Learning (X, y pairs)"]
    UNS["2. Unsupervised Learning (Unlabeled X)"]
    RL["3. Reinforcement Learning (State -> Action -> Reward)"]
    SEMI["4. Semi-Supervised (Few Labeled + Many Unlabeled)"]
    SELF["5. Self-Supervised (Pretext Labels from Raw X)"]

    ML --> SUP
    ML --> UNS
    ML --> RL
    ML --> SEMI
    ML --> SELF

    SUP --> SUPR["Regression: Continuous y"]
    SUP --> SUPC["Classification: Discrete Class y"]
    UNS --> UNSC["Clustering & Density"]
    UNS --> UNSD["Dimensionality Reduction & Anomaly"]
```

| Broad ML Type | Signal Used | Core Intuition (What It Means) | When to Use | Real-World Examples |
|---|---|---|---|---|
| **1. Supervised** | Labeled `(X, y)` pairs | Learns mapping $X \to \hat{y}$ minimizing loss against ground truth $y$ | Clean historical target labels exist | Spam detection, churn risk, house pricing |
| **2. Unsupervised** | Unlabeled `X` only | Discovers clusters, dense cores, latent manifolds, or anomalies | No labels exist; want structure or compression | Customer segments, PCA compression, outlier fraud flags |
| **3. Reinforcement** | Scalar `Reward rₜ` | Agent acts inside Environment to maximize long-term cumulative return | Sequential decisions with delayed feedback & explore/exploit | Dynamic pricing bandits, robotics, routing, Game AI |
| **4. Semi-Supervised** | Tiny `D_L` + Huge `D_U` | Propagates high-confidence pseudo-labels from small expert set | Expert labels costly while raw data is cheap | Medical X-ray triage, legal doc review |
| **5. Self-Supervised** | Auto-generated Pretext `X` | Masks or augments raw data so the data predicts itself | Massive raw text/vision/audio before downstream fine-tuning | LLM next-token prediction, BERT masking, SimCLR/CLIP |

---

## 2. Exhaustive Catalog of Algorithms Across Every Family

### A. Supervised — Regression (Continuous Targets)
- **Linear Family:** Ordinary Least Squares (`OLS`), Polynomial Regression, Ridge (`L₂`), Lasso (`L₁`), ElasticNet (`L₁+L₂`), Huber / Quantile Robust Regression, Generalized Linear Models (`Poisson`, `Gamma`, `Tweedie` GLM), Splines & GAMs (`Generalized Additive Models`).
- **Non-Linear / Margin / Tree:** Support Vector Regression (`SVR`), `k`-NN Regressor, Decision Tree Regressor (`CART`), Random Forest Regressor, Extra Trees, Gradient Boosting / `XGBoost` / `LightGBM` / `CatBoost`.

### B. Supervised — Classification (Discrete Targets)
- **Linear & Probabilistic:** Logistic Regression (Binary & Multinomial Softmax), Linear/Quadratic Discriminant Analysis (`LDA` / `QDA`), Naive Bayes (`Gaussian`, `Multinomial`, `Bernoulli`, `Complement`).
- **Margin, Instance & Neural:** Support Vector Machines (`Linear`, `RBF`, `Poly` kernels), `k`-Nearest Neighbors (`k-NN`), Multi-Layer Perceptron (`MLP`).
- **Trees & Ensembles:** `CART` (`Gini`/`Entropy`), `Random Forest` (Bagging), `Extra Trees`, `AdaBoost`, `Gradient Boosting`, `XGBoost`, `LightGBM`, `CatBoost`, `Stacking` & `Voting` Ensembles.

### C. Unsupervised — Clustering, Dimensionality Reduction & Anomalies
- **Partition / Centroid:** `K-Means`, Mini-Batch `K-Means`, `K-Medoids` (`PAM`), Spectral Clustering.
- **Density & Hierarchical:** `DBSCAN`, `HDBSCAN`, `OPTICS`, Agglomerative Clustering (`Ward`, `Complete`, `Single` linkage), `BIRCH`.
- **Probabilistic:** Gaussian Mixture Models (`GMM` via EM), Latent Dirichlet Allocation (`LDA` Topic Modeling).
- **Dimensionality Reduction:** `PCA` (Principal Component Analysis), Kernel `PCA`, Truncated `SVD`, `ICA` (Independent Component Analysis), `t-SNE`, `UMAP`, Isomap, Autoencoders.
- **Anomaly Detection:** `Isolation Forest`, Local Outlier Factor (`LOF`), One-Class `SVM`, Elliptic Envelope.

### D. Reinforcement, Semi-Supervised & Self-Supervised Methods
- **Reinforcement Learning:** Multi-Armed & Contextual Bandits (`ε-greedy`, `UCB`, `Thompson Sampling`), Value Iteration / `Q-Learning`, `SARSA`, Deep Q-Networks (`DQN`), Policy Gradient (`REINFORCE`), Actor–Critic (`A2C`/`PPO`), Model-Based RL (`MuZero`).
- **Semi-Supervised:** Self-Training (Confidence Pseudo-Labeling), Label Propagation & Label Spreading (`k-NN` graph), Co-Training, Consistency Regularization (`MixMatch`, `FixMatch`).
- **Self-Supervised:** Masked Language Modeling (`BERT`), Autoregressive Next-Token (`GPT`), Masked Autoencoders (`MAE`), Contrastive Representation Learning (`SimCLR`, `MoCo`, `CLIP`).

---

## 3. Quick Comparative Benchmark in Python (`scikit-learn`)

```python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = make_classification(n_samples=600, n_features=10, n_informative=6, random_state=42)

models = {
    "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression()),
    "Gaussian Naive Bayes": GaussianNB(),
    "k-NN (k=7)": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=7)),
    "RBF SVM": make_pipeline(StandardScaler(), SVC(probability=True, random_state=42)),
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
    "Gradient Boosting": GradientBoostingClassifier(random_state=42),
}

for name, clf in models.items():
    aucs = cross_val_score(clf, X, y, cv=5, scoring="roc_auc")
    print(f"{name:22s} | 5-Fold ROC-AUC = {aucs.mean():.4f} +/- {aucs.std():.4f}")
```

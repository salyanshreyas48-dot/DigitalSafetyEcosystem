# DigitalSafetyEcosystem — ML Engine

Standalone Python + Scikit-learn machine learning workspace for the **Spam vs. Legitimate** message classifier.

> **Scope Note**: The ML model classifies messages as **Spam** or **Legitimate** as an educational and analytical aid. It must not be represented as a definitive fraud detector.

---

## Directory Structure

```text
ml/
├── .venv/               # Project-local Python virtual environment (gitignored)
├── data/
│   ├── raw/             # Unmodified source datasets (gitignored)
│   └── processed/       # Cleaned and split datasets (gitignored)
├── src/                 # Training, preprocessing, evaluation, and inference modules
├── artifacts/           # Serialized model pipelines and metadata (gitignored)
├── outputs/             # Evaluation plots and metric reports (gitignored)
├── tests/               # Pytest unit and integration tests
├── .gitignore
├── requirements.txt
└── README.md
```

---

## Environment Setup

From the repository root (`DigitalSafetyEcosystem/`):

```bash
# 1. Create the local virtual environment (if not already present)
python3 -m venv ml/.venv

# 2. Activate the virtual environment (macOS / Linux)
source ml/.venv/bin/activate

# 3. Install pinned dependencies
pip install -r ml/requirements.txt
```

To deactivate when finished:

```bash
deactivate
```

---

## Exploratory Data Analysis (EDA)

Run the read-only EDA script against the original UCI SMS Spam Collection:

```bash
ml/.venv/bin/python ml/src/explore_dataset.py
```

Outputs are written to `ml/outputs/eda/`:
- `eda_summary.txt` — Human-readable summary report
- `eda_summary.json` — Machine-readable summary metrics
- `class_distribution.png` — Ham vs. spam class distribution chart
- `message_length_distribution.png` — Character length distribution by class

---

## Dataset Preparation & Leakage-Safe Splitting

Run the dataset preparation script to validate the raw dataset, remove exact `(label, message)` duplicates, and generate stratified 70% / 15% / 15% splits (`random_state=42`):

```bash
ml/.venv/bin/python ml/src/prepare_dataset.py
```

### Split Strategy
- **Exact Deduplication First**: Exact `(label, message)` duplicates are removed *before* splitting so no identical message appears across train, validation, and test sets.
- **Stratified 70 / 15 / 15 Split**: Preserves the `ham`/`spam` class ratio across `ml/data/processed/train.csv`, `ml/data/processed/validation.csv`, and `ml/data/processed/test.csv`.
- **Leakage Isolation**: `test.csv` is held out strictly for final evaluation and must not be used during feature engineering, training, or hyperparameter tuning.
- **Summary Output**: `ml/outputs/eda/split_summary.json` records counts, class distributions, and overlap checks.

---

## Baseline Model Development & Comparison

Train and compare baseline `Spam` vs. `Legitimate` (`ham`) classifiers on `train.csv` and evaluate on `validation.csv` (`test.csv` is never touched):

```bash
ml/.venv/bin/python ml/src/train_baselines.py
```

Run unit tests:

```bash
ml/.venv/bin/pytest ml/tests
```

### Feature Representation & Algorithms
- **TF-IDF (`TfidfVectorizer`)**: Converts raw text into weighted unigram and bigram features (`lowercase=True`, `stop_words=None`, `ngram_range=(1, 2)`, `min_df=2`), down-weighting common terms and emphasizing discriminative phrases.
- **Multinomial Naive Bayes**: A fast probabilistic baseline suited to word/n-gram frequency counts under feature-independence assumptions.
- **Logistic Regression (default & `class_weight="balanced"`)**: A linear discriminative classifier that learns feature weights directly; `class_weight="balanced"` increases the penalty for misclassifying minority `spam` examples, trading some precision for higher spam recall.

### Outputs & Artifacts
- `ml/outputs/models/baseline_comparison.json` and `baseline_comparison_report.txt`
- Confusion matrix heatmaps (`cm_*.png`) in `ml/outputs/models/`
- Fitted Scikit-learn pipelines (`*.joblib`) in `ml/artifacts/`

---

## Final Test Evaluation & Prediction Engine

Evaluate the selected saved model (`ml/artifacts/logistic_regression_balanced_tfidf.joblib`) once on the held-out test set (`ml/data/processed/test.csv`):

```bash
ml/.venv/bin/python ml/src/evaluate_test.py
```

Outputs are saved under `ml/outputs/evaluation/`:
- `test_evaluation.json` and `test_evaluation_report.txt`
- `cm_test_logistic_regression_balanced.png`
- `error_analysis.txt` (redacted false-positive and false-negative previews)

### Prediction Module Usage

Run from the CLI:

```bash
ml/.venv/bin/python ml/src/predict.py "URGENT! Claim your free prize now."
```

Or import in Python:

```python
from predict import load_model, predict_message

model = load_model()
result = predict_message("Are we still meeting at 5pm?", model=model)
```

### Run All Tests

```bash
ml/.venv/bin/pytest -v ml/tests
```

### Model & Dataset Limitations
- Trained on the UCI SMS Spam Collection (older English-language SMS patterns); it does not cover every modern scam or regional/Indian SMS pattern.
- Output probabilities are uncalibrated model scores and must not be presented as calibrated confidence.
- Predictions classify messages as `Spam` or `Legitimate` as an educational/analytical aid only—never as definitive proof of fraud.

---

## Planned ML Workflow

1. **Data Preparation**: Place raw labeled message datasets in `ml/data/raw/`, validate schema and class balance, and output clean train/validation/test splits to `ml/data/processed/`.
2. **Baseline Training & Evaluation**: Train a reproducible Scikit-learn text classification pipeline in `ml/src/`, evaluate precision, recall, F1, and confusion matrices into `ml/outputs/`, and save versioned artifacts to `ml/artifacts/`.
3. **Inference & Testing**: Expose a validated inference module in `ml/src/` returning `Spam` or `Legitimate` predictions with confidence scores, verified by `pytest` suites in `ml/tests/`.
4. **Backend Integration**: Connect the tested inference module to the FastAPI backend in the next roadmap stage.

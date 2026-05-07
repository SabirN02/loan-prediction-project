# Loan Prediction System

A web-based loan prediction system that uses machine learning to predict loan approval likelihood based on applicant information.

## Features

- **User-friendly Interface**: Clean and responsive web interface for entering loan application details
- **Real-time Predictions**: Instant loan approval predictions with confidence scores
- **RESTful API**: Flask-based backend API for predictions
- **Comprehensive Input Fields**: Captures all relevant applicant information including:
  - Personal details (gender, marital status, dependents)
  - Financial information (income, loan amount, loan term)
  - Credit history
  - Property details

## Project Structure

```
.
├── index.html          # Frontend HTML interface
├── style.css           # Styling for the web interface
├── script.js           # Frontend JavaScript logic
├── app.py              # Flask backend API
├── requirements.txt    # Python dependencies
└── README.md          # This file
```

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser

### Setup Instructions

1. **Install Python Dependencies**

```bash
pip install -r requirements.txt
```

2. **Start the Backend Server**

```bash
python app.py
```

The API will start running on `http://localhost:5000`

3. **Open the Frontend**

Simply open `index.html` in your web browser, or use a local server:

```bash
# Using Python's built-in server
python -m http.server 8000
```

Then navigate to `http://localhost:8000` in your browser.

## Usage

1. Fill in all the required fields in the form:
   - **Gender**: Male or Female
   - **Married**: Yes or No
   - **Dependents**: Number of dependents (0, 1, 2, 3+)
   - **Education**: Graduate or Not Graduate
   - **Self Employed**: Yes or No
   - **Applicant Income**: Monthly income in dollars
   - **Coapplicant Income**: Coapplicant's monthly income
   - **Loan Amount**: Requested loan amount
   - **Loan Term**: Loan duration in months
   - **Credit History**: Good (1) or Bad (0)
   - **Property Area**: Urban, Semiurban, or Rural

2. Click "Predict Loan Eligibility"

3. View the prediction result with confidence score

## API Endpoints

### POST /predict

Predicts loan approval based on applicant data.

**Request Body:**
```json
{
  "gender": "Male",
  "married": "Yes",
  "dependents": "0",
  "education": "Graduate",
  "selfEmployed": "No",
  "applicantIncome": 5000,
  "coapplicantIncome": 2000,
  "loanAmount": 150000,
  "loanTerm": 360,
  "creditHistory": 1,
  "propertyArea": "Urban"
}
```

**Response:**
```json
{
  "prediction": "Approved",
  "probability": 0.85,
  "input_data": { ... }
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy"
}
```

## Current Implementation

The current version uses a **rule-based prediction system** for demonstration purposes. The prediction logic considers:

- Credit history (most important factor)
- Income to loan amount ratio
- Education level
- Property area
- Marital status

## Future Enhancements

To improve this system, consider:

1. **Train a Machine Learning Model**: Replace the rule-based system with a trained model using algorithms like:
   - Logistic Regression
   - Random Forest
   - Gradient Boosting (XGBoost, LightGBM)
   - Neural Networks

2. **Add Data Persistence**: Store predictions in a database

3. **User Authentication**: Add login/signup functionality

4. **Historical Data**: Show past predictions and trends

5. **Model Explainability**: Add SHAP or LIME for explaining predictions

6. **A/B Testing**: Test different models and compare performance

7. **Deployment**: Deploy to cloud platforms (AWS, Azure, Heroku)

## Training Your Own Model

To replace the rule-based system with a trained model:

1. Collect historical loan data
2. Preprocess and clean the data
3. Train a model using scikit-learn:

```python
from sklearn.ensemble import RandomForestClassifier
import pickle

# Train your model
model = RandomForestClassifier()
model.fit(X_train, y_train)

# Save the model
with open('loan_model.pkl', 'wb') as f:
    pickle.dump(model, f)
```

4. Update `app.py` to load and use the trained model

## License

This project is open source and available for educational purposes.

## Contributing

Feel free to fork this project and submit pull requests for improvements!

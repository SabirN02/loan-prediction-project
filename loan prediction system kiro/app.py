from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pickle
import os

app = Flask(__name__)
CORS(app)

# Load the trained model (we'll create a simple one for demonstration)
# In production, you would load a pre-trained model
class LoanPredictor:
    def __init__(self):
        # Simple rule-based prediction for demonstration
        # In production, replace this with a trained ML model
        pass
    
    def predict(self, features):
        """
        Simple rule-based prediction
        In production, replace with: return self.model.predict(features)
        """
        # Extract key features
        credit_history = features['creditHistory']
        applicant_income = features['applicantIncome']
        coapplicant_income = features['coapplicantIncome']
        loan_amount = features['loanAmount']
        
        total_income = applicant_income + coapplicant_income
        
        # Simple rules for demonstration
        score = 0
        
        # Credit history is most important
        if credit_history == 1:
            score += 50
        
        # Income to loan ratio
        if total_income > 0:
            income_ratio = loan_amount / total_income
            if income_ratio < 2:
                score += 30
            elif income_ratio < 3:
                score += 20
            elif income_ratio < 4:
                score += 10
        
        # Education
        if features['education'] == 'Graduate':
            score += 10
        
        # Property area
        if features['propertyArea'] in ['Urban', 'Semiurban']:
            score += 5
        
        # Married applicants might be more stable
        if features['married'] == 'Yes':
            score += 5
        
        # Prediction based on score
        if score >= 60:
            return 1, score / 100  # Approved
        else:
            return 0, (100 - score) / 100  # Rejected

predictor = LoanPredictor()

@app.route('/')
def home():
    return jsonify({
        'message': 'Loan Prediction API',
        'status': 'running',
        'endpoints': {
            '/predict': 'POST - Make loan prediction'
        }
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['gender', 'married', 'dependents', 'education', 
                          'selfEmployed', 'applicantIncome', 'coapplicantIncome',
                          'loanAmount', 'loanTerm', 'creditHistory', 'propertyArea']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400
        
        # Make prediction
        prediction, probability = predictor.predict(data)
        
        result = {
            'prediction': 'Approved' if prediction == 1 else 'Rejected',
            'probability': float(probability),
            'input_data': data
        }
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'}), 200

if __name__ == '__main__':
    print("Starting Loan Prediction API...")
    print("Server running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)

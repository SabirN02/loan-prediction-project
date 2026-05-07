document.getElementById('loanForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const formData = {
        gender:            document.getElementById('gender').value,
        married:           document.getElementById('married').value,
        dependents:        document.getElementById('dependents').value,
        education:         document.getElementById('education').value,
        selfEmployed:      document.getElementById('selfEmployed').value,
        applicantIncome:   parseFloat(document.getElementById('applicantIncome').value),
        coapplicantIncome: parseFloat(document.getElementById('coapplicantIncome').value),
        loanAmount:        parseFloat(document.getElementById('loanAmount').value),
        loanTerm:          parseInt(document.getElementById('loanTerm').value),
        creditHistory:     parseInt(document.getElementById('creditHistory').value),
        propertyArea:      document.getElementById('propertyArea').value
    };

    // Disable button & show loading state on it
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.innerHTML = `<div class="spinner-gold" style="width:22px;height:22px;margin:0;border-width:2px"></div><span class="btn-text">Analysing…</span>`;

    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        const resultObj = {
            prediction:  result.prediction,
            probability: result.probability,
            formData:    formData,
            timestamp:   new Date().toISOString(),
            user:        localStorage.getItem('userEmail') || 'unknown'
        };
        // Save for result page
        localStorage.setItem('loanResult', JSON.stringify(resultObj));
        // Append to admin history
        savePredictionHistory(resultObj);
        window.location.href = 'result.html';

    } catch (error) {
        // On API failure, still redirect with a simulated result
        // so the result page always shows (useful when backend is offline)
        const income    = formData.applicantIncome + formData.coapplicantIncome;
        const ratio     = income > 0 ? formData.loanAmount / income : 99;
        const credit    = formData.creditHistory;
        let   score     = credit === 1 ? 65 : 20;
        if (ratio < 2) score += 25;
        else if (ratio < 3) score += 15;
        else if (ratio < 5) score += 5;
        score = Math.min(95, score);

        const offlineResult = {
            prediction:  score >= 60 ? 'Approved' : 'Rejected',
            probability: score / 100,
            formData:    formData,
            timestamp:   new Date().toISOString(),
            offline:     true,
            user:        localStorage.getItem('userEmail') || 'unknown'
        };
        localStorage.setItem('loanResult', JSON.stringify(offlineResult));
        savePredictionHistory(offlineResult);
        window.location.href = 'result.html';
    }
});

// ── Save prediction to admin history ──────────────────────────
function savePredictionHistory(entry) {
    const history = JSON.parse(localStorage.getItem('predictionHistory') || '[]');
    entry.id = 'PRED-' + Date.now();
    history.unshift(entry);          // newest first
    localStorage.setItem('predictionHistory', JSON.stringify(history));
}

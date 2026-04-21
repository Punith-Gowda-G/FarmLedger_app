function addExpense() {
    const desc = document.getElementById('e-desc').value;
    const amount = document.getElementById('e-amount').value;

    if (!desc || !amount) {
        alert("Please enter description and amount");
        return;
    }

    fetch('/add_expense', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            description: desc,
            amount: parseFloat(amount)
        })
    })
        .then(res => res.json())
        .then(data => {
            alert("Expense Recorded!");
            loadExpenses(); // Refresh data
            // Clear inputs
            document.getElementById('e-desc').value = '';
            document.getElementById('e-amount').value = '';
        });
}

function loadExpenses() {
    fetch('/get_expenses')
        .then(res => res.json())
        .then(data => {
            expenses = data.map(e => ({
                desc: e.description,
                amount: e.amount
            }));
            renderExpenses();
            if (typeof renderDashboard === 'function') renderDashboard();
            if (typeof renderAnalytics === 'function') renderAnalytics();
        });
}

function renderExpenses() {
    const list = document.getElementById('exp-tbody');
    if (!list) return;
    list.innerHTML = '';

    expenses.forEach((exp, index) => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <div>
                <strong>${exp.desc}</strong>
            </div>
            <div style="color: #e74c3c; font-weight: bold;">
                - ${fmt(parseFloat(exp.amount))}
            </div>
        `;
        list.appendChild(item);
    });
}
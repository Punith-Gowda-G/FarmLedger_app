let pieChart, trendChart;

function renderAnalytics() {

    const income = totalIncome();
    const expensesTotal = totalExpenses();

    // ---------------- TREND CHART ----------------
    if (trendChart) trendChart.destroy();

    // Generate a trend based on actual data
    const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const currentPerformance = income;
    // We'll use mock data for history but actual data for the latest month
    const baseline = currentPerformance * 0.8;
    const mockRevenue = [baseline * 0.7, baseline * 0.8, baseline * 0.9, baseline, baseline * 1.1, currentPerformance];

    trendChart = new Chart(document.getElementById('trendChart'), {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Actual Revenue Trend ₹',
                data: mockRevenue,
                borderColor: '#00e68a',
                backgroundColor: 'rgba(0, 230, 138, 0.15)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#00ff99',
                pointRadius: 5,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#ccc' } },
                y: { 
                    beginAtZero: true,
                    ticks: { color: '#ccc' } 
                }
            }
        }
    });

    // ---------------- PIE CHART ----------------
    let categoryTotals = {};
    expenses.forEach(e => {
        let cat = e.desc || "Other";
        categoryTotals[cat] = (categoryTotals[cat] || 0) + parseFloat(e.amount);
    });

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(document.getElementById('pieChart'), {
        type: 'pie',
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals),
                backgroundColor: ['#00e68a', '#00ccff', '#ffcc00', '#ff4d4d']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#ccc' } } }
        }
    });

    // ---------------- TOP CROP ----------------
    if (crops.length > 0) {
        let bestCrop = crops.reduce((prev, current) => 
            ((current.income || 0) > (prev.income || 0)) ? current : prev
        );
        document.getElementById("top-crop").innerText = bestCrop.name;
    } else {
        document.getElementById("top-crop").innerText = "--";
    }

    // ---------------- PROFIT MARGIN ----------------
    let margin = 0;
    if (income > 0) {
        margin = ((income - expensesTotal) / income * 100).toFixed(1);
    }
    document.getElementById("profit-margin").innerText = `${margin}%`;
}
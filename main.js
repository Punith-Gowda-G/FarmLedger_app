// ---------------- DATA ----------------
let crops = [];
let expenses = [];
let pageId = 'dashboard';

let miniChart; // to avoid duplicate charts

// ---------------- BACKGROUNDS ----------------
const backgrounds = {
    'dashboard': 'url("/static/images/dashboard_bg.png")',
    'crops': 'url("/static/images/crops_bg.png")',
    'expenses': 'url("/static/images/expenses_bg.png")',
    'inventory': 'url("/static/images/dashboard_bg.png")',
    'tasks': 'url("/static/images/dashboard_bg.png")',
    'analytics': 'url("/static/images/dashboard_bg.png")'
};

// ---------------- HELPERS ----------------
function fmt(n) {
    return '₹' + Math.round(n || 0).toLocaleString('en-IN');
}

function totalIncome() {
    return crops.reduce((sum, c) => sum + (c.income || 0), 0);
}

function totalExpenses() {
    return expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
}

// ---------------- PAGE SWITCH ----------------
function showPage(id, element) {
    pageId = id;
    const pages = ['dashboard', 'crops', 'expenses', 'inventory', 'tasks', 'analytics'];

    // hide all
    pages.forEach(p => {
        document.getElementById('page-' + p).style.display = 'none';
    });

    // show selected
    document.getElementById('page-' + pageId).style.display = 'block';

    // active nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    if (element) element.classList.add('active');

    // change background
    const bg = document.getElementById('bg-container-main');
    if (bg && backgrounds[pageId]) {
        bg.style.backgroundImage = backgrounds[pageId];
    }

    // trigger page-specific functions
    if (pageId === 'dashboard') renderDashboard();
    if (pageId === 'analytics') renderAnalytics();
}

// ---------------- DASHBOARD ----------------
function renderDashboard() {

    // KPI
    document.getElementById('d-crops').textContent = crops.length;
    document.getElementById('d-income').textContent = fmt(totalIncome());
    document.getElementById('d-expenses').textContent = fmt(totalExpenses());
    document.getElementById('d-profit').textContent = fmt(totalIncome() - totalExpenses());

    // MINI CHART (destroy previous)
    if (miniChart) miniChart.destroy();

    miniChart = new Chart(document.getElementById('miniChart'), {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                data: [10, 20, 15, 25, 30, 22, 40],
                borderColor: '#00ff99',
                borderWidth: 3,
                fill: true,
                backgroundColor: 'rgba(0,255,150,0.1)',
                tension: 0.4
            }]
        },
        options: {
            animation: {
                duration: 2000,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { display: false },
                y: { display: false }
            }
        }
    });

    // CROP STATUS
    let html = "";
    crops.forEach(c => {
        html += `
        <div style="margin:10px 0;">
            <b>${c.name}</b>
            <div style="height:6px;background:#333;border-radius:5px;">
                <div style="width:${(c.stage || 1) * 20}%;background:#00ff99;height:6px;"></div>
            </div>
        </div>`;
    });

    const cropStatusEl = document.getElementById('crop-status');
    if (cropStatusEl) {
        cropStatusEl.innerHTML = html || "<p>No crops added</p>";
    }

    // WEATHER (basic)
    const weatherSidebar = document.getElementById('weather-sidebar');
    if (weatherSidebar) weatherSidebar.innerHTML = "🌡️ 28°C | 💧 60% | 🌤️ Clear";
    
    const weatherDashboard = document.getElementById('weather-dashboard');
    if (weatherDashboard) weatherDashboard.innerHTML = "🌡️ 28°C | 💧 60% | 🌤️ Clear";

    // Re-render analytics if currently on that page
    if (pageId === 'analytics' && typeof renderAnalytics === 'function') {
        renderAnalytics();
    }

    renderMarketData();
}

function renderMarketData() {
    fetch('/market_data')
    .then(res => res.json())
    .then(data => {
        const list = document.getElementById('market-prices-list');
        if (!list) return;

        let html = "";
        for (const crop in data) {
            const info = data[crop];
            const trendIcon = info.trend === 'up' ? '📈' : (info.trend === 'down' ? '📉' : '➖');
            const trendColor = info.trend === 'up' ? '#00ff99' : (info.trend === 'down' ? '#ff4d4d' : '#999');
            
            html += `
                <div style="display:flex; justify-content:space-between; margin:8px 0; padding:8px; background:rgba(255,255,255,0.03); border-radius:8px;">
                    <span><b>${crop}</b></span>
                    <span style="color:${trendColor}">${trendIcon} ₹${info.price} / ${info.unit}</span>
                </div>
            `;
        }
        list.innerHTML = html;
    });
}

// ---------------- INITIAL LOAD ----------------
window.onload = () => {

    // set default background
    const bg = document.getElementById('bg-container-main');
    if (bg) bg.style.backgroundImage = backgrounds['dashboard'];

    // show dashboard first
    renderDashboard();
    renderInsights();

    // 🔥 IMPORTANT: fetch global crop data
    if (typeof loadCrops === 'function') {
        loadCrops();
    }

    // 🔥 IMPORTANT: fetch global expense data
    if (typeof loadExpenses === 'function') {
        loadExpenses();
    }

    // Load weather data
    if (typeof loadWeather === 'function') {
        loadWeather();
    }

    if (typeof loadInventory === 'function') loadInventory();
    if (typeof loadTasks === 'function') loadTasks();

    checkAuth();
};

function toggleAuth(isReg) {
    document.getElementById('login-form').style.display = isReg ? 'none' : 'block';
    document.getElementById('register-form').style.display = isReg ? 'block' : 'none';
    document.getElementById('auth-title').textContent = isReg ? '🌿 Register' : '🌿 FarmLedger';
}

function handleLogin() {
    const username = document.getElementById('u-login').value;
    const password = document.getElementById('p-login').value;

    fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json().then(data => ({ status: res.status, data })))
    .then(({ status, data }) => {
        if (status === 200) {
            checkAuth();
        } else {
            alert(data.message);
        }
    });
}

function handleRegister() {
    const username = document.getElementById('u-reg').value;
    const password = document.getElementById('p-reg').value;

    fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        toggleAuth(false);
    });
}

function handleLogout() {
    fetch('/logout')
    .then(() => {
        window.location.reload();
    });
}

function checkAuth() {
    fetch('/check_auth')
    .then(res => res.json())
    .then(data => {
        const farmApp = document.getElementById('farm-app');
        const loginPage = document.getElementById('login-page');
        
        if (data.authenticated) {
            farmApp.style.display = 'flex';
            loginPage.style.display = 'none';
            // Refresh data once authenticated
            if (typeof loadCrops === 'function') loadCrops();
            if (typeof loadExpenses === 'function') loadExpenses();
            if (typeof loadInventory === 'function') loadInventory();
            if (typeof loadTasks === 'function') loadTasks();
        } else {
            farmApp.style.display = 'none';
            loginPage.style.display = 'flex';
        }
    });
}
function renderInsights() {
    let insights = [];

    // Financial Insights
    if (totalIncome() > totalExpenses()) {
        insights.push("✅ Your farm is profitable");
    } else {
        insights.push("⚠️ Expenses are higher than income");
    }

    // Inventory Insights (NEW)
    if (typeof inventory !== 'undefined') {
        const lowStock = inventory.filter(i => i.quantity < 10);
        lowStock.forEach(item => {
            insights.push(`📦 <b>Low Stock:</b> Only ${item.quantity} ${item.unit} of ${item.item_name} left!`);
        });
    }

    // Task Insights (NEW)
    if (typeof tasks !== 'undefined') {
        const pendingCount = tasks.filter(t => t.status === 'Pending').length;
        if (pendingCount > 0) {
            insights.push(`📅 <b>Pending:</b> You have ${pendingCount} active tasks to complete.`);
        }
    }

    // Basic count-based insights
    if (crops.length > 3) {
        insights.push("🌱 You are managing multiple crops efficiently");
    }

    if (expenses.length > 5) {
        insights.push("💡 Consider reducing input costs");
    }

    document.getElementById("insights-list").innerHTML =
        insights.map(i => `<li>${i}</li>`).join("");
}

function renderMarketData() {
    fetch('/market_data')
    .then(res => res.json())
    .then(data => {
        const list = document.getElementById('market-prices-list');
        if (!list) return;

        let html = "";
        let marketInsights = [];

        for (const crop in data) {
            const info = data[crop];
            const trendIcon = info.trend === 'up' ? '📈' : (info.trend === 'down' ? '📉' : '➖');
            const trendColor = info.trend === 'up' ? '#00ff99' : (info.trend === 'down' ? '#ff4d4d' : '#999');
            
            if (info.trend === 'up') {
                marketInsights.push(`📈 Market price for <b>${crop}</b> is rising! Good time to sell.`);
            }

            html += `
                <div style="display:flex; justify-content:space-between; margin:8px 0; padding:8px; background:rgba(255,255,255,0.03); border-radius:8px;">
                    <span><b>${crop}</b></span>
                    <span style="color:${trendColor}">${trendIcon} ₹${info.price} / ${info.unit}</span>
                </div>
            `;
        }
        list.innerHTML = html;

        // Append market insights if any
        if (marketInsights.length > 0) {
            const insightsList = document.getElementById("insights-list");
            marketInsights.forEach(mi => {
                const li = document.createElement('li');
                li.innerHTML = mi;
                insightsList.appendChild(li);
            });
        }
    });
}
function predictIncome() {
    let area = document.getElementById("c-area").value;

    fetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area })
    })
        .then(res => res.json())
        .then(data => {
            alert("Predicted Income: ₹" + data.predicted_income);
        });
}
function login() {
    fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: document.getElementById('username').value,
            password: document.getElementById('password').value
        })
    })
        .then(res => res.json())
        .then(data => alert(data.message));
}
function loadWeather() {
    const apiKey = "YOUR_API_KEY"; // Placeholder
    
    if (apiKey === "YOUR_API_KEY") {
        console.warn("Weather API key missing. Using mock data.");
        const mockData = {
            main: { temp: 28, humidity: 60 },
            weather: [{ main: "Clear" }]
        };
        updateWeatherUI(mockData);
        return;
    }

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=Bangalore&appid=${apiKey}&units=metric`)
        .then(res => res.json())
        .then(data => updateWeatherUI(data));
}

function updateWeatherUI(data) {
    let temp = data.main.temp;
    let humidity = data.main.humidity;
    let condition = data.weather[0].main;

    const weatherSidebar = document.getElementById("weather-sidebar");
    if (weatherSidebar) {
        weatherSidebar.innerHTML = `🌡️ ${temp}°C | 💧 ${humidity}% | ☁️ ${condition}`;
    }
    
    const weatherDashboard = document.getElementById("weather-dashboard");
    if (weatherDashboard) {
        weatherDashboard.innerHTML = `🌡️ ${temp}°C | 💧 ${humidity}% | ☁️ ${condition}`;
    }

    generateWeatherInsights(temp, condition);
}
function generateWeatherInsights(temp, condition) {

    let insights = [];

    if (temp > 35) {
        insights.push("🔥 High temperature → Increase irrigation");
    }

    if (condition.toLowerCase().includes("rain")) {
        insights.push("🌧️ Rain expected → Avoid watering crops");
    }

    if (temp < 20) {
        insights.push("❄️ Low temperature → Protect crops");
    }

    document.getElementById("insights-list").innerHTML =
        insights.map(i => `<li>${i}</li>`).join("");
}
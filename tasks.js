let tasks = [];

function addTask() {
    const desc = document.getElementById('t-desc').value;
    const date = document.getElementById('t-date').value;

    if (!desc || !date) {
        alert("Please enter both Description and Date");
        return;
    }

    fetch('/add_task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc, due_date: date })
    })
    .then(res => res.json())
    .then(() => {
        alert("Task scheduled!");
        loadTasks();
        document.getElementById('t-desc').value = '';
    });
}

function loadTasks() {
    fetch('/get_tasks')
    .then(res => res.json())
    .then(data => {
        tasks = data;
        renderTasks();
        if (typeof renderInsights === 'function') renderInsights();
    });
}

function renderTasks() {
    const list = document.getElementById('tasks-list');
    list.innerHTML = '';

    tasks.forEach(t => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.style.opacity = t.status === 'Done' ? '0.5' : '1';
        
        div.innerHTML = `
            <div style="flex-grow:1; text-decoration: ${t.status === 'Done' ? 'line-through' : 'none'}">
                <strong>${t.description}</strong><br>
                <small>📅 Due: ${t.due_date}</small>
            </div>
            <button onclick="toggleTask(${t.id})" style="padding: 5px 10px; background: ${t.status === 'Done' ? '#555' : '#00ff99'}; color: ${t.status === 'Done' ? 'white' : 'black'}; border:none; border-radius:5px; cursor:pointer;">
                ${t.status === 'Done' ? 'Undo' : 'Done'}
            </button>
        `;
        list.appendChild(div);
    });
}

function toggleTask(id) {
    fetch('/toggle_task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    })
    .then(res => res.json())
    .then(() => loadTasks());
}

let inventory = [];

function addInventory() {
    const name = document.getElementById('i-name').value;
    const qty = document.getElementById('i-qty').value;
    const unit = document.getElementById('i-unit').value;
    const category = document.getElementById('i-cat').value;

    if (!name || !qty) {
        alert("Please enter Name and Quantity");
        return;
    }

    fetch('/add_inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_name: name, quantity: qty, unit, category })
    })
    .then(res => res.json())
    .then(() => {
        alert("Inventory updated!");
        loadInventory();
        document.getElementById('i-name').value = '';
        document.getElementById('i-qty').value = '';
    });
}

function loadInventory() {
    fetch('/get_inventory')
    .then(res => res.json())
    .then(data => {
        inventory = data;
        renderInventory();
        if (typeof renderInsights === 'function') renderInsights();
    });
}

function renderInventory() {
    const list = document.getElementById('inventory-list');
    list.innerHTML = '';

    inventory.forEach(item => {
        const div = document.createElement('div');
        div.className = 'list-item';
        // determine color based on quantity (mock logic)
        const isLow = item.quantity < 10;
        div.innerHTML = `
            <div style="flex-grow:1">
                <strong>${item.item_name}</strong> <small>(${item.category})</small>
                <div style="height:4px;background:#333;width:100%;margin-top:5px;border-radius:2px;">
                    <div style="height:4px;width:${Math.min(item.quantity * 2, 100)}%;background:${isLow ? '#ff4d4d' : '#00ff99'};border-radius:2px;"></div>
                </div>
            </div>
            <div style="margin-left:15px; font-weight:bold; color:${isLow ? '#ff4d4d' : 'white'}">
                ${item.quantity} ${item.unit}
                ${isLow ? '<br><small style="color:#ff4d4d">Low Stock!</small>' : ''}
            </div>
        `;
        list.appendChild(div);
    });
}

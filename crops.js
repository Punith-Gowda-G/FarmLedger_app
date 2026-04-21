function addCrop() {
    const name = document.getElementById('c-name').value;
    const area = document.getElementById('c-area').value;
    const income = document.getElementById('c-income').value;
    const stage = document.getElementById('c-stage').value;

    console.log("Adding crop:", { name, area, income, stage });

    if (!name || !area) {
        alert("Please enter both Crop Name and Area.");
        return;
    }

    fetch('/add_crop', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            name, 
            area: parseFloat(area), 
            income: parseFloat(income) || 0,
            stage: parseInt(stage) 
        })
    })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw new Error(err.error || "Server Error") });
            }
            return res.json();
        })
        .then(data => {
            console.log("Success:", data);
            alert("Crop Added!");
            loadCrops();   // refresh data
            // Clear inputs
            document.getElementById('c-name').value = '';
            document.getElementById('c-area').value = '';
            document.getElementById('c-income').value = '';
        })
        .catch(err => {
            console.error("Error adding crop:", err);
            alert("Failed to add crop: " + err.message);
        });
}
function renderCrops() {
    const list = document.getElementById('crops-list');
    list.innerHTML = '';

    crops.forEach((crop, index) => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <div>
                <strong>${crop.name}</strong> - ${crop.area} Acres
            </div>
            <div style="color: #2ecc71; font-weight: bold;">
                + ${fmt(crop.income)}
            </div>
        `;
        list.appendChild(item);
    });
}
function loadCrops() {
    fetch('/get_crops')
        .then(res => res.json())
        .then(data => {
            crops = data;   // update global array
            renderDashboard();
            renderCropsList();
        });
}
function renderCropsList() {
    let html = "";

    crops.forEach(c => {
        html += `
            <div>
                <b>${c.name}</b> - ${c.area} acres
            </div>
        `;
    });

    document.getElementById('crops-list').innerHTML = html;
}
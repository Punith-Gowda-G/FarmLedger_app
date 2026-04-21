from flask import Flask, render_template, request, jsonify, session
from flask_sqlalchemy import SQLAlchemy
from sklearn.linear_model import LinearRegression
import numpy as np
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import io
from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
from flask import send_file

app = Flask(__name__)

# DATABASE CONFIG
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///farm.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.secret_key = 'super-secret-farm-key-123' # Use a real secret in production

db = SQLAlchemy(app)

# ---------------- MODEL ----------------
from datetime import datetime

class Crop(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    area = db.Column(db.Float)
    income = db.Column(db.Float, default=0)
    stage = db.Column(db.Integer, default=1)  # 1 to 5
    date = db.Column(db.DateTime, default=datetime.utcnow)

class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.String(200))
    amount = db.Column(db.Float)
    date = db.Column(db.DateTime, default=datetime.utcnow)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(200))

class Inventory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(100))
    quantity = db.Column(db.Float)
    unit = db.Column(db.String(20)) # kg, bags, liters
    category = db.Column(db.String(50)) # Seeds, Fertilizer, etc.

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.String(200))
    due_date = db.Column(db.String(50))
    status = db.Column(db.String(20), default='Pending') # Pending, Done

# Dummy training data
X = np.array([[1],[2],[3],[4]])
y = np.array([10000,20000,30000,40000])

model = LinearRegression()
model.fit(X, y)

# ---------------- ROUTES ----------------
@app.route('/')
def home():
    return render_template('index.html')

# ADD CROP
@app.route('/add_crop', methods=['POST'])
def add_crop():
    try:
        data = request.json
        if not data or 'name' not in data or 'area' not in data:
            return jsonify({"error": "Missing required fields"}), 400

        new_crop = Crop(
            name=data['name'],
            area=float(data['area']),
            income=float(data.get('income', 0)),
            stage=int(data.get('stage', 1))
        )

        db.session.add(new_crop)
        db.session.commit()
        return jsonify({"message": "Crop added successfully"})
    except Exception as e:
        print(f"Error adding crop: {e}")
        return jsonify({"error": str(e)}), 500

# GET CROPS
@app.route('/get_crops')
def get_crops():
    crops = Crop.query.all()

    result = []
    for c in crops:
        result.append({
            "id": c.id,
            "name": c.name,
            "area": c.area,
            "income": c.income,
            "stage": c.stage
        })

    return jsonify(result)

# ADD EXPENSE
@app.route('/add_expense', methods=['POST'])
def add_expense():
    try:
        data = request.json
        if not data or 'description' not in data or 'amount' not in data:
            return jsonify({"error": "Missing required fields"}), 400

        new_exp = Expense(
            description=data['description'],
            amount=float(data['amount'])
        )
        db.session.add(new_exp)
        db.session.commit()
        return jsonify({"message": "Expense added"})
    except Exception as e:
        print(f"Error adding expense: {e}")
        return jsonify({"error": str(e)}), 500

# GET EXPENSES
@app.route('/get_expenses')
def get_expenses():
    expenses = Expense.query.all()
    result = []
    for e in expenses:
        result.append({
            "id": e.id,
            "description": e.description,
            "amount": e.amount
        })
    return jsonify(result)

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    area = float(data['area'])

    prediction = model.predict([[area]])

    return jsonify({"predicted_income": int(prediction[0])})

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    user = User(
        username=data['username'],
        password=generate_password_hash(data['password'])
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User created"})

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(username=data['username']).first()

    if user and check_password_hash(user.password, data['password']):
        session['user_id'] = user.id
        session['username'] = user.username
        return jsonify({"message": "Login success"})
    else:
        return jsonify({"message": "Invalid credentials"}), 401

@app.route('/logout')
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})

@app.route('/check_auth')
def check_auth():
    if 'user_id' in session:
        return jsonify({"authenticated": True, "username": session['username']})
    return jsonify({"authenticated": False})

@app.route('/export')
def export():
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    content = []
    content.append(Paragraph("Farm Report", styles['Title']))
    content.append(Paragraph(f"Total Crops: {Crop.query.count()}", styles['Normal']))

    doc.build(content)

    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name="report.pdf")

# ---------------- NEW REALISTIC FEATURES ----------------

# INVENTORY
@app.route('/get_inventory')
def get_inventory():
    items = Inventory.query.all()
    return jsonify([{
        "id": i.id, "item_name": i.item_name, "quantity": i.quantity, 
        "unit": i.unit, "category": i.category
    } for i in items])

@app.route('/add_inventory', methods=['POST'])
def add_inventory():
    data = request.json
    new_item = Inventory(
        item_name=data['item_name'],
        quantity=float(data['quantity']),
        unit=data['unit'],
        category=data['category']
    )
    db.session.add(new_item)
    db.session.commit()
    return jsonify({"message": "Inventory updated"})

# TASKS
@app.route('/get_tasks')
def get_tasks():
    tasks = Task.query.all()
    return jsonify([{
        "id": t.id, "description": t.description, 
        "due_date": t.due_date, "status": t.status
    } for t in tasks])

@app.route('/add_task', methods=['POST'])
def add_task():
    data = request.json
    new_task = Task(
        description=data['description'],
        due_date=data['due_date']
    )
    db.session.add(new_task)
    db.session.commit()
    return jsonify({"message": "Task added"})

@app.route('/toggle_task', methods=['POST'])
def toggle_task():
    data = request.json
    task = Task.query.get(data['id'])
    if task:
        task.status = 'Done' if task.status == 'Pending' else 'Pending'
        db.session.commit()
    return jsonify({"message": "Task updated"})

# MARKET PRICE (Mock data for realism)
@app.route('/market_data')
def market_data():
    prices = {
        "Rice": {"price": 3200, "unit": "quintal", "trend": "up"},
        "Wheat": {"price": 2400, "unit": "quintal", "trend": "down"},
        "Tomato": {"price": 45, "unit": "kg", "trend": "up"},
        "Onion": {"price": 30, "unit": "kg", "trend": "stable"},
    }
    return jsonify(prices)

# ---------------- RUN ----------------
if __name__ == '__main__':
    with app.app_context():
        db.create_all()   # create DB
    app.run(debug=True)
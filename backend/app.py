from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

DB_NAME = os.path.join(os.getcwd(), "finance.db")

# Initialize DB
def init_db():
    conn = sqlite3.connect(DB_NAME)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            category TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_db()

# Get all transactions
@app.route("/api/transactions", methods=["GET"])
def get_transactions():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.execute("SELECT id, title, amount, type, category FROM transactions")
    data = [{"id": r[0], "title": r[1], "amount": r[2], "type": r[3], "category": r[4]} for r in cur]
    conn.close()
    return jsonify(data)

# Add a new transaction
@app.route("/api/transactions", methods=["POST"])
def add_transaction():
    body = request.json
    title = body.get("title")
    amount = body.get("amount")
    type_ = body.get("type")
    category = body.get("category")

    if not title or not amount or not type_ or not category:
        return jsonify({"message": "Invalid request"}), 400

    conn = sqlite3.connect(DB_NAME)
    cur = conn.execute(
        "INSERT INTO transactions (title, amount, type, category) VALUES (?,?,?,?)",
        (title, amount, type_, category)
    )
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"id": new_id, "title": title, "amount": amount, "type": type_, "category": category}), 201

# Edit a transaction
@app.route("/api/transactions/<int:id>", methods=["PUT"])
def edit_transaction(id):
    body = request.json
    title = body.get("title")
    amount = body.get("amount")
    type_ = body.get("type")
    category = body.get("category")

    if not title or not amount or not type_ or not category:
        return jsonify({"message":"Invalid request"}), 400

    conn = sqlite3.connect(DB_NAME)
    conn.execute(
        "UPDATE transactions SET title=?, amount=?, type=?, category=? WHERE id=?",
        (title, amount, type_, category, id)
    )
    conn.commit()
    conn.close()
    return jsonify({"message":"Transaction updated"}), 200

# Delete a transaction
@app.route("/api/transactions/<int:id>", methods=["DELETE"])
def delete_transaction(id):
    conn = sqlite3.connect(DB_NAME)
    conn.execute("DELETE FROM transactions WHERE id=?", (id,))
    conn.commit()
    conn.close()
    return jsonify({"message":"Transaction deleted"}), 200

# Health check
@app.route("/api/health")
def health():
    return jsonify({"status":"ok"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

import os
from flask import Flask, request, jsonify, render_template, session, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_session import Session
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

app = Flask(__name__)

# ── Config ─────────────────────────────
app.config["SECRET_KEY"] = "sriii-ai-secret"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///chat.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Session config
app.config["SESSION_TYPE"] = "filesystem"
Session(app)

db = SQLAlchemy(app)

# ── Groq AI ────────────────────────────
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

print("✅ Sriii AI started")

# ── Database Model ─────────────────────
class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100))
    role = db.Column(db.String(20))  # user / assistant
    content = db.Column(db.Text)

# ── Create DB ──────────────────────────
with app.app_context():
    db.create_all()

# ── Home / Login ───────────────────────
@app.route("/", methods=["GET", "POST"])
def home():
    if request.method == "POST":
        username = request.form.get("username")
        session["username"] = username
        return redirect(url_for("chat_page"))
    return render_template("login.html")

# ── Chat Page ──────────────────────────
@app.route("/chat")
def chat_page():
    if "username" not in session:
        return redirect(url_for("home"))
    return render_template("index.html", user=session["username"])

# ── Chat API ───────────────────────────
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data["message"]

    username = session.get("username")

    # Save user message
    db.session.add(Message(username=username, role="user", content=message))
    db.session.commit()

    # Get last messages (memory)
    history = Message.query.filter_by(username=username).order_by(Message.id.desc()).limit(10).all()
    history = history[::-1]

    messages = [
        {"role": "system", "content": "You are Sriii AI, a smart assistant."}
    ]

    for msg in history:
        messages.append({"role": msg.role, "content": msg.content})

    # AI response
    if groq_client:
        response = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=messages,
            temperature=0.7,
            max_tokens=300
        )
        reply = response.choices[0].message.content
    else:
        reply = "AI not available (no API key)"

    # Save assistant reply
    db.session.add(Message(username=username, role="assistant", content=reply))
    db.session.commit()

    return jsonify({"reply": reply})

# ── Run ────────────────────────────────
if __name__ == "__main__":
    app.run(debug=True)
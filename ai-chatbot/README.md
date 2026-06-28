# ✦ AI Chatbot Assistant

A full-stack AI chatbot web application built with **Python**, **Flask**, and vanilla **JavaScript**. Features a polished dark-mode chat interface with real-time responses via the **OpenAI API** and a smart built-in fallback engine — no API key required to run.

---

## 🖼 Screenshots

> _Add screenshots by running the app and capturing the chat interface._

| Chat Interface | Mobile View |
|---|---|
| _(screenshot here)_ | _(screenshot here)_ |

---

## ✨ Features

- 💬 **Real-time chat UI** — smooth, modern chat bubbles for user and bot
- 🤖 **OpenAI integration** — GPT-3.5 Turbo when an API key is provided
- 🧠 **Smart fallback engine** — keyword-matched responses for demo mode
- ⌨️ **Typing indicator** — animated dots while the bot "thinks"
- 📱 **Fully responsive** — desktop sidebar collapses to a slide-over on mobile
- 🎨 **Dark-mode UI** — electric-indigo accent on a near-black canvas
- ✍️ **Markdown-lite rendering** — `**bold**`, `*italic*`, and `` `code` `` in messages
- 🔒 **Input validation** — length limits and sanitization on both front and back end
- ⚡ **Zero dependencies on the frontend** — pure HTML + CSS + JS, no frameworks

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.10+, Flask 3 |
| **AI** | OpenAI API (`gpt-3.5-turbo`) / built-in fallback |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES2020) |
| **Config** | python-dotenv |
| **Version Control** | Git / GitHub |

---

## 📁 Project Structure

```
ai-chatbot/
│
├── app.py              # Flask server — routes and AI logic
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variable template
├── .gitignore          # Git ignore rules
├── README.md           # This file
│
├── static/
│   ├── style.css       # Full UI stylesheet (dark theme)
│   └── script.js       # Chat logic — fetch, render, scroll
│
└── templates/
    └── index.html      # Jinja2 chat page template
```

---

## 🚀 Installation & Setup

### Prerequisites
- Python 3.10 or higher
- pip
- (Optional) An OpenAI API key from [platform.openai.com](https://platform.openai.com)

### 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-chatbot.git
cd ai-chatbot
```

### 2 — Create a virtual environment

```bash
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
```

### 3 — Install dependencies

```bash
pip install -r requirements.txt
```

### 4 — Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and (optionally) paste your OpenAI API key:

```env
OPENAI_API_KEY=sk-...your-key-here...
```

> Leave `OPENAI_API_KEY` blank to run in **Demo Mode** with smart built-in responses.

### 5 — Run the application

```bash
python app.py
```

Open your browser and navigate to: **http://localhost:5000**

---

## 💬 Usage

| Action | How |
|---|---|
| Send a message | Type and press **Enter** or click the **Send** button |
| New line | **Shift + Enter** |
| Clear chat | Click **New Chat** in the sidebar |

### Demo Mode — try asking:
- `hello` / `hi` / `hey`
- `what is AI?`
- `tell me about Python`
- `what is Flask?`
- `tell me a joke`
- `what can you do?`
- `bye`

---

## 🔌 API Reference

### `POST /chat`

Send a user message and receive a bot reply.

**Request body:**
```json
{ "message": "Hello, how are you?" }
```

**Success response `200`:**
```json
{ "reply": "Hey! I'm doing great. How can I help?", "status": "ok" }
```

**Error response `400`:**
```json
{ "error": "Message cannot be empty", "status": "error" }
```

---

## 🔮 Future Improvements

- [ ] **Conversation memory** — maintain multi-turn context in the OpenAI API call
- [ ] **User authentication** — login with sessions and per-user chat history
- [ ] **Database persistence** — store chat logs in SQLite / PostgreSQL
- [ ] **Streaming responses** — stream tokens word-by-word for a faster feel
- [ ] **Voice input** — integrate the Web Speech API for microphone support
- [ ] **Multiple AI providers** — add Anthropic Claude / Google Gemini as options
- [ ] **Deployments** — one-click deploy to Render, Railway, or Fly.io
- [ ] **Docker support** — `Dockerfile` + `docker-compose.yml`

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

## 👨‍💻 Author

**Your Name**  
[github.com/YOUR_USERNAME](https://github.com/YOUR_USERNAME) · [linkedin.com/in/YOUR_HANDLE](https://linkedin.com/in/YOUR_HANDLE)

---

> Built as a portfolio project demonstrating full-stack Python development, REST API design, AI integration, and responsive UI engineering.

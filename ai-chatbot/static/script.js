/**
 * AI Chatbot Assistant — Frontend Logic
 * Handles: sending messages, receiving replies, rendering bubbles,
 *          typing indicator, auto-scroll, mobile sidebar toggle.
 */

// ── DOM references ────────────────────────────────────────────────
const messagesArea = document.getElementById("messagesArea");
const userInput    = document.getElementById("userInput");
const sendBtn      = document.getElementById("sendBtn");
const menuToggle   = document.getElementById("menuToggle");
const sidebar      = document.querySelector(".sidebar");

// ── Typing indicator element (created once, reused) ───────────────
const typingRow = createTypingIndicator();
messagesArea.appendChild(typingRow);

// Set welcome message timestamp
const welcomeTime = document.getElementById("welcomeTime");
if (welcomeTime) welcomeTime.textContent = formatTime(new Date());

// ── Mobile sidebar overlay ────────────────────────────────────────
const overlay = document.createElement("div");
overlay.className = "sidebar-overlay";
document.body.appendChild(overlay);

menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("open");
  overlay.classList.toggle("active");
});

overlay.addEventListener("click", () => {
  sidebar.classList.remove("open");
  overlay.classList.remove("active");
});

// ── Auto-resize textarea ──────────────────────────────────────────
userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 140) + "px";
});

// ── Keyboard: Enter sends, Shift+Enter is newline ─────────────────
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();   // prevent actual newline
    sendMessage();
  }
});

// ── Send button click ─────────────────────────────────────────────
sendBtn.addEventListener("click", sendMessage);

// ── Main send function ────────────────────────────────────────────
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;                     // ignore empty messages
  if (sendBtn.disabled) return;         // prevent double-send

  // 1. Append user bubble
  appendMessage("user", text);

  // 2. Clear input and reset height
  userInput.value = "";
  userInput.style.height = "auto";
  userInput.focus();

  // 3. Disable input while waiting
  setLoading(true);

  // 4. Show typing indicator
  showTyping(true);

  try {
    // 5. POST to Flask /chat endpoint
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    if (!response.ok) {
      // HTTP error (e.g. 400, 500)
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server error ${response.status}`);
    }

    const data = await response.json();

    // 6. Hide typing and show bot reply
    showTyping(false);
    appendMessage("bot", data.reply);

  } catch (err) {
    // 7. Handle network / server errors gracefully
    showTyping(false);
    showErrorToast(err.message || "Something went wrong. Please try again.");
  } finally {
    // 8. Re-enable input regardless of outcome
    setLoading(false);
  }
}

// ── Append a message bubble ───────────────────────────────────────
/**
 * @param {"user"|"bot"} sender
 * @param {string}       text
 */
function appendMessage(sender, text) {
  const isBot = sender === "bot";

  // Outer row
  const row = document.createElement("div");
  row.className = `message ${isBot ? "bot-message" : "user-message"}`;

  // Avatar
  const avatar = document.createElement("div");
  avatar.className = `avatar ${isBot ? "bot-avatar" : "user-avatar"}`;
  avatar.textContent = isBot ? "✦" : "U";

  // Bubble
  const bubble = document.createElement("div");
  bubble.className = `bubble ${isBot ? "bot-bubble" : "user-bubble"}`;

  // Convert newlines to <br> and basic markdown-style bold/italic
  bubble.innerHTML = formatText(text);

  // Timestamp
  const ts = document.createElement("span");
  ts.className = "timestamp";
  ts.textContent = formatTime(new Date());
  bubble.appendChild(ts);

  row.appendChild(avatar);
  row.appendChild(bubble);

  // Insert before the typing indicator so typing always stays last
  messagesArea.insertBefore(row, typingRow);

  // Scroll to bottom smoothly
  scrollToBottom();
}

// ── Typing indicator ──────────────────────────────────────────────
function createTypingIndicator() {
  const row = document.createElement("div");
  row.className = "message bot-message";
  row.id = "typingIndicator";

  const avatar = document.createElement("div");
  avatar.className = "avatar bot-avatar";
  avatar.textContent = "✦";

  const dots = document.createElement("div");
  dots.className = "typing-dots";
  dots.innerHTML = "<span></span><span></span><span></span>";

  row.appendChild(avatar);
  row.appendChild(dots);
  return row;
}

function showTyping(visible) {
  typingRow.style.display = visible ? "flex" : "none";
  if (visible) scrollToBottom();
}

// ── Loading state (disable input + button) ────────────────────────
function setLoading(isLoading) {
  sendBtn.disabled    = isLoading;
  userInput.disabled  = isLoading;
}

// ── Scroll to latest message ──────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    messagesArea.scrollTo({
      top: messagesArea.scrollHeight,
      behavior: "smooth",
    });
  });
}

// ── Error toast ───────────────────────────────────────────────────
let toastTimeout = null;

function showErrorToast(message) {
  // Create toast if not already present
  let toast = document.getElementById("errorToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "errorToast";
    toast.className = "error-toast";
    document.body.appendChild(toast);
  }

  toast.textContent = "⚠ " + message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 4000);
}

// ── Clear chat ────────────────────────────────────────────────────
function clearChat() {
  // Remove all message rows except the typing indicator
  const rows = messagesArea.querySelectorAll(".message:not(#typingIndicator)");
  rows.forEach((r) => r.remove());

  // Re-insert a fresh welcome message
  const welcome = document.createElement("div");
  welcome.className = "message bot-message";
  welcome.innerHTML = `
    <div class="avatar bot-avatar">✦</div>
    <div class="bubble bot-bubble">
      <p>Chat cleared! 🧹 I'm ready for a fresh conversation.</p>
      <span class="timestamp">${formatTime(new Date())}</span>
    </div>`;
  messagesArea.insertBefore(welcome, typingRow);

  // Close sidebar on mobile
  sidebar.classList.remove("open");
  overlay.classList.remove("active");

  userInput.focus();
}

// ── Helpers ───────────────────────────────────────────────────────

/**
 * Format Date as "HH:MM AM/PM"
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Lightly format plain text:
 *  - Newlines → <br>
 *  - **bold** → <strong>
 *  - *italic* → <em>
 *  - `code` → <code>
 * @param {string} text
 * @returns {string} HTML string
 */
function formatText(text) {
  // Escape any existing HTML to prevent XSS
  let safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Apply simple markdown-like transforms
  safe = safe
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")    // **bold**
    .replace(/\*(.+?)\*/g, "<em>$1</em>")                // *italic*
    .replace(/`(.+?)`/g, "<code>$1</code>")              // `code`
    .replace(/\n/g, "<br>");                              // newlines

  return safe;
}

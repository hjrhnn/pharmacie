// frontend/src/components/Chatbot.jsx
import { useState, useRef, useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Suggestions de démarrage ─────────────────────────────────────────────────
const SUGGESTIONS = [
  { emoji: "💡", label: "Idées de projets web", q: "Donne-moi 5 idées de projets web créatifs" },
  { emoji: "📚", label: "Apprendre à coder",    q: "Comment apprendre à coder rapidement ?" },
  { emoji: "🐛", label: "Déboguer mon code",    q: "Comment déboguer efficacement en JavaScript ?" },
];

// ── Sous-composants ──────────────────────────────────────────────────────────

function BotAvatar() {
  return (
    <div style={{
      width: 30, height: 30, minWidth: 30, borderRadius: "50%",
      background: "#EFF6FF", display: "flex", alignItems: "center",
      justifyContent: "center", marginTop: 2,
    }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M8 12h8M12 8v8"/>
      </svg>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "2px 0" }}>
      {[0, 0.2, 0.4].map((delay, i) => (
        <span key={i} style={{
          width: 7, height: 7, borderRadius: "50%",
          background: "#888", display: "inline-block",
          animation: `groqDots 1.3s ${delay}s ease-in-out infinite`,
        }} />
      ))}
    </div>
  );
}

// ── Composant principal ──────────────────────────────────────────────────────

export default function Chatbot({ isInline = false }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Bonjour ! 👋 Je suis votre assistant IA. Comment puis-je vous aider ?" }
  ]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [isOpen, setIsOpen]         = useState(isInline); // Always open if inline
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, [input]);

  const sendMessage = async (text) => {
    text = (text || input).trim();
    if (!text || loading) return;

    setShowSuggestions(false);
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || `Erreur ${res.status}`);
      }

      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);

    } catch (e) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: `❌ ${e.message}`, isError: true }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([{ role: "assistant", content: "Conversation réinitialisée. Comment puis-je vous aider ?" }]);
    setShowSuggestions(true);
  };

  // ── Styles ───────────────────────────────────────────────────────────────

  const s = {
    fab: {
      position: "fixed", bottom: 24, right: 24, zIndex: 1000,
      width: 56, height: 56, borderRadius: "50%",
      background: "#2563EB", color: "#fff", border: "none",
      cursor: "pointer", display: "flex", alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 20px rgba(37,99,235,0.4)",
      transition: "transform 0.2s, box-shadow 0.2s",
      display: isInline ? "none" : "flex",
    },
    window: {
      position: isInline ? "relative" : "fixed",
      bottom: isInline ? "auto" : 92,
      right: isInline ? "auto" : 24,
      zIndex: 999,
      width: isInline ? "100%" : 370,
      height: isInline ? 600 : 560,
      display: (isOpen || isInline) ? "flex" : "none",
      flexDirection: "column",
      background: "#fff",
      borderRadius: 16,
      border: "1px solid rgba(0,0,0,0.08)",
      boxShadow: isInline ? "none" : "0 12px 40px rgba(0,0,0,0.15)",
      overflow: "hidden",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    header: {
      padding: "12px 16px",
      borderBottom: "1px solid rgba(0,0,0,0.06)",
      display: "flex", alignItems: "center", gap: 10,
      background: "#EFF6FF", flexShrink: 0,
    },
    messages: {
      flex: 1, overflowY: "auto", padding: "16px 14px",
      display: "flex", flexDirection: "column", gap: 12,
    },
    row: (role) => ({
      display: "flex", gap: 8,
      flexDirection: role === "user" ? "row-reverse" : "row",
      alignItems: "flex-end",
    }),
    bubble: (role, isError) => ({
      maxWidth: "75%", padding: "10px 14px",
      fontSize: 14, lineHeight: 1.65, borderRadius: 16,
      borderBottomLeftRadius:  role !== "user" ? 4 : 16,
      borderBottomRightRadius: role === "user" ? 4 : 16,
      background: isError ? "#FEF2F2"
        : role === "user" ? "#2563EB"
        : "#F3F4F6",
      color: isError ? "#DC2626"
        : role === "user" ? "#fff"
        : "#111827",
      border: isError ? "1px solid #FECACA" : "none",
      wordBreak: "break-word", whiteSpace: "pre-wrap",
    }),
    userAvatar: {
      width: 28, height: 28, minWidth: 28, borderRadius: "50%",
      background: "#2563EB", display: "flex", alignItems: "center",
      justifyContent: "center", marginTop: 2,
    },
    suggestions: {
      padding: "0 14px 12px",
      display: "flex", flexDirection: "column", gap: 6,
    },
    suggBtn: {
      padding: "8px 12px", border: "1px solid rgba(0,0,0,0.1)",
      borderRadius: 10, background: "#F9FAFB",
      color: "#374151", fontSize: 13, cursor: "pointer",
      textAlign: "left", transition: "all 0.15s",
      display: "flex", alignItems: "center", gap: 8,
    },
    inputBar: {
      padding: "10px 12px",
      borderTop: "1px solid rgba(0,0,0,0.06)",
      display: "flex", alignItems: "flex-end", gap: 8,
      background: "#fff", flexShrink: 0,
    },
    textarea: {
      flex: 1, resize: "none",
      border: "1px solid rgba(0,0,0,0.12)",
      borderRadius: 12, padding: "9px 13px",
      fontSize: 14, fontFamily: "inherit",
      minHeight: 40, maxHeight: 120,
      background: "#F9FAFB", outline: "none",
      lineHeight: 1.5, color: "#111827",
    },
    sendBtn: {
      width: 40, height: 40, borderRadius: "50%", border: "none",
      background: loading ? "#DBEAFE" : "#2563EB",
      color: "#fff", cursor: loading ? "not-allowed" : "pointer",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, transition: "background 0.15s",
    },
  };

  return (
    <>
      <style>{`
        @keyframes groqDots {
          0%,60%,100% { transform:translateY(0); opacity:.4 }
          30% { transform:translateY(-5px); opacity:1 }
        }
        .groq-fab:hover { transform: scale(1.07) !important; }
        .groq-sugg:hover { background: #EFF6FF !important; border-color: #2563EB !important; color: #2563EB !important; }
      `}</style>

      {/* ── Bouton flottant ── */}
      {!isInline && (
        <button className="groq-fab" style={s.fab} onClick={() => setIsOpen(o => !o)} aria-label="Ouvrir le chat">
          {isOpen
            ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          }
        </button>
      )}

      {/* ── Fenêtre de chat ── */}
      <div style={s.window}>

        {/* Header */}
        <div style={s.header}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#DBEAFE", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Assistant IA</div>
            <div style={{ fontSize: 12, color: "#6B7280", display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2563EB", display: "inline-block" }} />
              Propulsé par Groq · LLaMA 3
            </div>
          </div>
          <button onClick={resetChat} style={{ padding: "5px 10px", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 6, background: "transparent", fontSize: 12, color: "#6B7280", cursor: "pointer" }}>
            ↺ Reset
          </button>
        </div>

        {/* Messages */}
        <div style={s.messages}>
          {messages.map((msg, i) => (
            <div key={i} style={s.row(msg.role)}>
              {msg.role === "assistant" && <BotAvatar />}
              {msg.role === "user" && (
                <div style={s.userAvatar}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                </div>
              )}
              <div style={s.bubble(msg.role, msg.isError)}>{msg.content}</div>
            </div>
          ))}

          {loading && (
            <div style={s.row("assistant")}>
              <BotAvatar />
              <div style={s.bubble("assistant", false)}><TypingDots /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {showSuggestions && (
          <div style={s.suggestions}>
            {SUGGESTIONS.map((s_, i) => (
              <button key={i} className="groq-sugg" style={s.suggBtn}
                onClick={() => sendMessage(s_.q)}>
                <span>{s_.emoji}</span> {s_.label}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={s.inputBar}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Écrivez votre message… (Entrée pour envoyer)"
            rows={1}
            style={s.textarea}
          />
          <button onClick={() => sendMessage()} disabled={loading} style={s.sendBtn} aria-label="Envoyer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>

      </div>
    </>
  );
}

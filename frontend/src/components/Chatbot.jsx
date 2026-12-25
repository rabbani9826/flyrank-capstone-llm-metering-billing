
import { useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
} from "lucide-react";

import "./Chatbot.css";

const DEFAULT_API_URL =
  "https://flyrank-capstone-billing-api.onrender.com";

export default function Chatbot({
  apiKey,
  apiBaseUrl = DEFAULT_API_URL,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm MeterFlow AI. I can help explain API usage, token consumption, quotas, and billing. How can I help you?",
    },
  ]);

  async function sendMessage(event) {
    event.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    if (!apiKey) {
      setError("Please connect your tenant API key first.");
      return;
    }

    setError("");
    setMessage("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setLoading(true);

    try {
      const response = await fetch(
        `${apiBaseUrl.replace(/\/$/, "")}/api/llm/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({
            message: userMessage,
            systemPrompt:
              "You are MeterFlow AI, a helpful assistant for an API usage metering and billing platform. Explain API usage, token consumption, quotas, subscription plans, and simulated billing in simple language. Be accurate and concise. Do not claim to know the user's live account information unless it is provided in the conversation.",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to generate an AI response."
        );
      }

      if (!data.answer) {
        throw new Error(
          "The AI service did not return an answer. Please try again."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer,
          usage: data.usage,
          model: data.model,
          provider: data.provider,
        },
      ]);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the AI service."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="meter-chat">

      {/* Chatbot window */}
      {isOpen && (
        <section className="meter-chat-window">

          {/* Header */}
          <header className="meter-chat-header">
            <div className="meter-chat-brand">
              <div className="meter-chat-avatar">
                <Sparkles size={20} />
              </div>

              <div>
                <h3>MeterFlow AI</h3>
                <span>Powered by Groq</span>
              </div>
            </div>

            <button
              className="meter-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={21} />
            </button>
          </header>

          {/* Messages */}
          <div className="meter-chat-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`meter-chat-message ${item.role}`}
              >
                <div className="meter-chat-message-icon">
                  {item.role === "assistant" ? (
                    <Bot size={18} />
                  ) : (
                    <User size={18} />
                  )}
                </div>

                <div className="meter-chat-bubble">
                  <p>{item.content}</p>

                  {item.usage && (
                    <div className="meter-chat-usage">
                      <span>
                        Tokens: {item.usage.totalTokens ?? 0}
                      </span>

                      {item.model && (
                        <span> · {item.model}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="meter-chat-message assistant">
                <div className="meter-chat-message-icon">
                  <Bot size={18} />
                </div>

                <div className="meter-chat-bubble typing">
                  <Loader2
                    size={17}
                    className="meter-chat-spinner"
                  />
                  Thinking...
                </div>
              </div>
            )}

          </div>

          {/* Error */}
          {error && (
            <div className="meter-chat-error">
              {error}
            </div>
          )}

          {/* Message input */}
          <form
            className="meter-chat-form"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Ask MeterFlow AI..."
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              disabled={loading}
              maxLength={12000}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          <div className="meter-chat-footer">
            AI responses may not always be accurate.
          </div>

        </section>
      )}

      {/* Floating chatbot button */}
      <button
        className="meter-chat-launcher"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
      >
        {isOpen ? (
          <X size={25} />
        ) : (
          <MessageCircle size={25} />
        )}
      </button>

    </div>
  );
}

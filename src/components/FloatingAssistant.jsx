import { useState } from "react";
import { sendChatMessage } from "../services/chatService";

const suggestedQuestions = [
  "How can I identify a phishing message?",
  "What should I do if I receive a suspicious link?",
  "How can I protect my bank account online?",
];

export default function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSend(value = input) {
    const message = value.trim();

    if (!message || isSending) return;

    const history = messages.map(({ role, content }) => ({
      role,
      content,
    }));

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setInput("");
    setError("");
    setIsSending(true);

    try {
      const reply = await sendChatMessage(message, history);

      setMessages((previous) => [
        ...previous,
        { role: "model", content: reply },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend();
  }

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close assistant"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] cursor-default bg-black/30"
        />
      )}

      <aside
        aria-label="Cyber Safety Assistant"
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 z-[101] flex h-dvh w-full flex-col border-l border-border bg-surface shadow-2xl transition-transform duration-300 ease-in-out sm:w-1/2 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex shrink-0 items-center justify-between bg-[#123F46] px-5 py-5 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl">
              🛡️
            </div>

            <div>
              <h2 className="font-semibold">Cyber Safety Assistant</h2>
              <p className="mt-1 text-xs text-white/70">
                Your digital safety companion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close assistant"
            className="rounded-lg px-3 py-1 text-2xl transition hover:bg-white/10"
          >
            ×
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-6 sm:px-7">
          {messages.length === 0 && (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#123F46]/10 text-3xl">
                🛡️
              </div>

              <h3 className="text-xl font-semibold text-text-primary">
                How can I help you today?
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-text-muted">
                Ask me about online scams, suspicious messages, digital fraud
                or ways to stay safe online.
              </p>

              <div className="mt-8 grid w-full max-w-md gap-3 text-left">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSend(question)}
                    className="rounded-xl border border-border bg-bg px-4 py-3 text-left text-sm text-text-primary transition hover:border-[#237D78] hover:bg-[#237D78]/5 disabled:opacity-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                  message.role === "user"
                    ? "rounded-br-sm bg-[#123F46] text-white"
                    : "rounded-bl-sm border border-border bg-bg text-text-primary"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm border border-border bg-bg px-4 py-3 text-sm text-text-muted">
                Assistant is thinking...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-border bg-surface p-4 sm:p-6">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-bg px-4 py-3 focus-within:border-[#237D78]">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={isSending}
                maxLength={2000}
                placeholder="Ask a cyber safety question..."
                aria-label="Your message"
                className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
              />

              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className="rounded-lg bg-[#123F46] px-4 py-2 text-white transition hover:bg-[#237D78] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? "..." : "➤"}
              </button>
            </div>
          </form>

          <p className="mt-3 text-center text-xs text-text-muted">
            Never share passwords, OTPs or banking credentials with the assistant.
            Always verify important information independently.
          </p>
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Close assistant" : "Open assistant"}
        aria-expanded={isOpen}
        className="fixed bottom-5 right-5 z-[99] flex h-14 w-14 items-center justify-center rounded-full bg-[#123F46] text-2xl text-white shadow-lg transition hover:scale-105 hover:bg-[#237D78] focus:outline-none focus:ring-4 focus:ring-[#237D78]/30"
      >
        🛡️
      </button>
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../services/chatService";
import MarkdownMessage from "../components/MarkdownMessage";
import { useAuth } from "../context/AuthContext";
const PROMPTS = [
  {
    icon: "🛡️",
    title: "Recognize online scams",
    description: "Understand common fraud warning signs.",
    prompt: "What are the most common signs of an online scam?",
  },
  {
    icon: "✉️",
    title: "Understand phishing",
    description: "Learn how suspicious messages work.",
    prompt: "How can I identify a phishing message?",
  },
  {
    icon: "🔐",
    title: "Protect your accounts",
    description: "Explore passwords and account security.",
    prompt: "What are the best practices for protecting my online accounts?",
  },
  {
    icon: "💳",
    title: "Digital payment safety",
    description: "Learn safer payment practices.",
    prompt: "How can I stay safe when making digital payments?",
  },
];

function createConversation() {
  return {
    id: Date.now() + Math.random(),
    title: "New conversation",
    messages: [],
  };
}

function AssistantMark({ small = false }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-[#123F46] text-white ${
        small ? "h-8 w-8 text-sm" : "h-11 w-11 text-xl"
      }`}
      aria-hidden="true"
    >
      ✳
    </div>
  );
}

export default function AIAssistantPage() {
  const { session } = useAuth();
  const [conversations, setConversations] = useState([createConversation()]);
  const [activeId, setActiveId] = useState(() => conversations[0].id);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeId,
  );

  const messages = activeConversation?.messages ?? [];
  const hasMessages = messages.length > 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  function handleNewChat() {
    const conversation = createConversation();

    setConversations((previous) => [conversation, ...previous]);
    setActiveId(conversation.id);
    setInput("");
    setError("");
  }

  function handleSelectConversation(id) {
    setActiveId(id);
    setError("");
  }

  async function handleSend(value = input) {
    const message = value.trim();

    if (!message || isSending || !activeConversation) return;

    const conversationId = activeId;
    const history = activeConversation.messages.map(({ role, content }) => ({
      role,
      content,
    }));

    const userMessage = { role: "user", content: message };

    setConversations((previous) =>
      previous.map((conversation) => {
        if (conversation.id !== conversationId) return conversation;

        return {
          ...conversation,
          title:
            conversation.messages.length === 0
              ? message.slice(0, 38) + (message.length > 38 ? "…" : "")
              : conversation.title,
          messages: [...conversation.messages, userMessage],
        };
      }),
    );

    setInput("");
    setError("");
    setIsSending(true);

    try {
      const reply = await sendChatMessage(
        message,
        history,
        session?.access_token,
      );

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [
                  ...conversation.messages,
                  { role: "model", content: reply },
                ],
              }
            : conversation,
        ),
      );
    } catch (err) {
      setError(
        err.message || "We couldn't generate a response. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend();
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <section className="-mx-4 -my-8 overflow-hidden sm:-mx-6 sm:-my-10">
      <div className="mx-auto grid min-h-[680px] max-w-[1500px] grid-cols-1 overflow-hidden border-y border-border bg-white shadow-sm lg:min-h-[calc(100dvh-150px)] lg:grid-cols-[260px_minmax(0,1fr)] lg:rounded-2xl lg:border">
        {/* Conversation sidebar */}
        <aside className="hidden border-r border-border bg-[#F8FAF8] lg:flex lg:flex-col">
          <div className="border-b border-border p-5">
            <div className="flex items-center gap-3">
              <AssistantMark />
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-[#173F42]">
                  Safety Assistant
                </h1>
                <p className="text-xs text-text-muted">
                  DigitalSafetyEcosystem
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#123F46] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#237D78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#237D78] focus-visible:ring-offset-2"
            >
              <span className="text-lg">+</span>
              New conversation
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Recent conversations
            </p>

            <div className="space-y-1">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => handleSelectConversation(conversation.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                    conversation.id === activeId
                      ? "bg-[#E8F0ED] font-medium text-[#123F46]"
                      : "text-text-secondary hover:bg-[#EEF2EF]"
                  }`}
                >
                  <span aria-hidden="true">◷</span>
                  <span className="min-w-0 truncate">{conversation.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border p-4">
            <div className="rounded-xl bg-[#EDF3EF] p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#234E48]">
                <span>🔒</span>
                Your privacy matters
              </div>
              <p className="mt-2 text-xs leading-5 text-[#58706A]">
                Never share passwords, OTPs or banking credentials with an AI
                assistant.
              </p>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="flex min-h-[680px] min-w-0 flex-col bg-[#FCFDFB] lg:min-h-0">
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-white px-4 py-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <div className="lg:hidden">
                <AssistantMark small />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-[#173F42] sm:text-base">
                  Digital Safety Assistant
                </h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Your guide to safer digital habits
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary transition hover:bg-[#F2F6F3] lg:hidden"
            >
              + New chat
            </button>

            <div className="hidden items-center gap-2 rounded-full bg-[#EDF5EF] px-3 py-1.5 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-[#3D7055]">
                AI assistant
              </span>
            </div>
          </header>

          {/* Conversation */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
            {!hasMessages ? (
              <div className="mx-auto flex min-h-[480px] max-w-3xl flex-col justify-center">
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0ED]">
                    <span className="text-3xl">✳</span>
                  </div>

                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#478078]">
                    Your digital safety companion
                  </p>

                  <h3 className="text-2xl font-semibold tracking-tight text-[#173F42] sm:text-3xl">
                    How can I help you stay safe?
                  </h3>

                  <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-text-secondary">
                    Ask questions about online scams, suspicious messages,
                    digital payments, privacy and more.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      disabled={isSending}
                      onClick={() => handleSend(item.prompt)}
                      className="group rounded-xl border border-border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#8AB8A9] hover:shadow-md disabled:opacity-50"
                    >
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF3EF] text-lg">
                        {item.icon}
                      </div>

                      <h4 className="text-sm font-semibold text-[#234E48] group-hover:text-[#237D78]">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        {item.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-7">
                {messages.map((message, index) => (
                  <div
                    key={`${activeId}-${index}`}
                    className={`flex gap-3 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "model" && <AssistantMark small />}

                    <div
                      className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[80%] ${
                        message.role === "user"
                          ? "rounded-br-sm bg-[#123F46] text-white"
                          : "rounded-bl-sm border border-border bg-white text-[#334A47] shadow-sm"
                      }`}
                    >
                      {message.role === "model" ? (
                        <MarkdownMessage content={message.content} />
                      ) : (
                        message.content
                      )}
                    </div>
                  </div>
                ))}

                {isSending && (
                  <div className="flex items-center gap-3">
                    <AssistantMark small />
                    <div className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-muted">
                      <span className="animate-pulse">
                        Preparing a response…
                      </span>
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <p className="font-semibold">We couldn't get a response.</p>
                    <p className="mt-1">{error}</p>
                    <p className="mt-2 text-xs">
                      Your message remains in this conversation. You can try
                      sending it again.
                    </p>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="shrink-0 border-t border-border bg-white px-4 py-4 sm:px-8 sm:py-5">
            <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
              <div className="flex items-end gap-3 rounded-2xl border border-[#DCE5DF] bg-[#FAFCFA] p-2 transition focus-within:border-[#6DA394] focus-within:ring-2 focus-within:ring-[#237D78]/10">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSending}
                  maxLength={2000}
                  placeholder="Ask your digital safety question..."
                  aria-label="Your message"
                  className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-5 text-text-primary outline-none placeholder:text-text-muted disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message"
                  className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123F46] text-lg text-white transition hover:bg-[#237D78] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ↑
                </button>
              </div>

              <div className="mt-3 flex flex-col justify-between gap-1 text-center sm:flex-row sm:text-left">
                <p className="text-[11px] text-text-muted">
                  Enter to send · Shift + Enter for a new line
                </p>
                <p className="text-[11px] text-text-muted">
                  Never share passwords, OTPs or financial credentials.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

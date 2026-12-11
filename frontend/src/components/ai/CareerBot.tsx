import { useState } from "react";
import { Bot, Send, Sparkles, User, RefreshCw, MessageSquare } from "lucide-react";
import { api } from "../../api";
import { Button } from "../Button";
import { UiCard } from "../Layout";

type ChatMessage = {
  sender: "bot" | "user";
  text: string;
  time: string;
};

const quickQuestions = [
  "What skills should I highlight for Spring Boot roles?",
  "How can I improve my resume match score?",
  "What questions should I expect in a full-stack interview?",
  "What is the average tech salary in Sri Lanka?",
];

export function CareerBot({ jobId }: { jobId?: number }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "bot",
      text: "Hello! I am your SkillMatch AI Career Assistant. Ask me about vacancy requirements, interview questions, tech skill gaps, or resume optimization tips.",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  async function handleSend(textToSend?: string) {
    const question = (textToSend ?? input).trim();
    if (!question || loading) return;

    const userMsg: ChatMessage = {
      sender: "user",
      text: question,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const url = jobId ? `/ai-analysis/chat?jobId=${jobId}` : "/ai-analysis/chat";
      const res = await api.post<{ answer: string }>(url, { message: question });
      const botMsg: ChatMessage = {
        sender: "bot",
        text: res.data.answer || "I have analyzed your query based on current tech market trends.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "I am temporarily offline. Please ensure your backend service is running and try again.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <UiCard padding="md" className="flex flex-col h-[520px] shadow-sm border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <Bot size={18} />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
              SkillMatch AI Assistant
              <span className="flex size-2 rounded-full bg-emerald-500" />
            </p>
            <p className="text-[11px] text-slate-500">Live AI Job & Interview Guidance</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setMessages([
              {
                sender: "bot",
                text: "Conversation reset. How can I help you accelerate your tech career today?",
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ])
          }
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          title="Reset conversation"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1 text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.sender === "bot" && (
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                AI
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                m.sender === "user"
                  ? "bg-blue-600 text-white rounded-br-xs"
                  : "bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200/60"
              }`}
            >
              <p className="whitespace-pre-line">{m.text}</p>
              <span
                className={`mt-1 block text-[9px] ${
                  m.sender === "user" ? "text-blue-100 text-right" : "text-slate-400"
                }`}
              >
                {m.time}
              </span>
            </div>
            {m.sender === "user" && (
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                <User size={12} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5 items-center text-slate-400 text-xs">
            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
              AI
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-slate-400 animate-bounce" />
              <span className="size-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
              <span className="size-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      {/* Suggested Quick Questions */}
      <div className="border-t border-slate-100 pt-2 pb-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
          <Sparkles size={11} className="text-blue-500" /> Suggested Questions
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSend(q)}
              className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="flex items-center gap-2 border-t border-slate-100 pt-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask AI about interview questions, tech skills, salary…"
          disabled={loading}
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
        />
        <Button
          size="sm"
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="h-10 px-3.5"
        >
          <Send size={14} />
        </Button>
      </div>
    </UiCard>
  );
}

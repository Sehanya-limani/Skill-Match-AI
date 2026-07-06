import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../Button";
import { UiCard } from "../Layout";

const tips = [
  { q: "find react jobs", a: "Try the Jobs page with filter: React. Save roles and apply once your resume is uploaded." },
  { q: "improve match score", a: "Add resume keywords that match job descriptions. Our AI scores skills overlap automatically." },
  { q: "employer posting", a: "Go to Workspace → create a company profile, then publish a job to appear in the public feed." },
];

export function CareerBot() {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("Hi! I can help you find jobs, improve match scores, or guide employer posting.");

  function ask() {
    const text = input.trim().toLowerCase();
    if (!text) return;
    const match = tips.find((t) => text.includes(t.q.split(" ")[0]) || t.q.includes(text.split(" ")[0]));
    if (match) setReply(match.a);
    else if (text.includes("job")) {
      setReply("Browse open roles on the Jobs page. Use search to filter by skill or title.");
      navigate(`/jobs?q=${encodeURIComponent(input.trim())}`);
    } else setReply("Ask about jobs, match scores, or employer posting. Try: find react jobs");
    setInput("");
  }

  return (
    <UiCard padding="md" className="sticky top-24">
      <div className="flex items-center gap-2">
        <div className="grid size-10 place-items-center rounded-xl bg-brand-teal/10 text-brand-teal">
          <Bot size={20} />
        </div>
        <div>
          <p className="heading-card !text-base">Career assistant</p>
          <p className="body-sm">AI-style guidance</p>
        </div>
      </div>
      <p className="body-md mt-4 rounded-xl bg-brand-snow/80 p-3">{reply}</p>
      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder="Ask about jobs…"
          className="input-field h-10 flex-1 rounded-xl px-3 text-sm"
        />
        <Button size="sm" onClick={ask} aria-label="Send">
          <Send size={16} />
        </Button>
      </div>
    </UiCard>
  );
}

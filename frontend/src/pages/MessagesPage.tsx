import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Send,
  MessageSquare,
  Search,
  CheckCheck,
  User,
  ShieldCheck,
  Building2,
  Sparkles,
} from "lucide-react";
import { api, getErrorMessage } from "../api";
import { RootState } from "../store";
import { Button } from "../components/Button";
import { PageHero, PageShell } from "../components/Layout";

type Message = {
  id: number;
  content: string;
  createdAt?: string;
  sender?: { id: number; firstName: string; lastName: string; role?: string };
  receiver?: { id: number; firstName: string; lastName: string; role?: string };
};

const SUGGESTED_CONTACTS = [
  { id: "1", name: "System Administrator", role: "ADMIN", snippet: "Platform updates and security notices" },
  { id: "2", name: "Recruitment Team", role: "EMPLOYER", snippet: "Interview scheduling and feedback" },
  { id: "3", name: "Alex Rivera", role: "JOB_SEEKER", snippet: "Candidate application discussion" },
];

export function MessagesPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [otherUserId, setOtherUserId] = useState("2");
  const [content, setContent] = useState("");
  const [searchContact, setSearchContact] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const conversation = useQuery({
    queryKey: ["messages", otherUserId],
    queryFn: async () => (await api.get<Message[]>(`/messages/conversation/${otherUserId}`)).data,
    enabled: Boolean(user && otherUserId),
    refetchInterval: 10_000,
  });

  const sendMutation = useMutation({
    mutationFn: async () =>
      (
        await api.post<Message>("/messages", {
          receiverId: Number(otherUserId),
          content: content.trim(),
        })
      ).data,
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.data]);

  if (!user) return <Navigate to="/login" replace />;

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey && content.trim() && !sendMutation.isPending) {
      e.preventDefault();
      sendMutation.mutate();
    }
  }

  const activeContact =
    SUGGESTED_CONTACTS.find((c) => c.id === otherUserId) ?? {
      id: otherUserId,
      name: `User #${otherUserId}`,
      role: "MEMBER",
      snippet: "Direct channel",
    };

  return (
    <PageShell className="messages-shell max-w-none gap-6 px-4 sm:px-8 lg:px-10">
      <PageHero
        eyebrow="Direct Communications"
        title="Messages"
        subtitle="Secure conversations between verified candidates, hiring teams, and platform administrators."
      />

      <div className="grid h-[620px] rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden md:grid-cols-[300px_minmax(0,1fr)]">
        {/* Left Sidebar: Conversations & Contacts */}
        <div className="flex flex-col border-r border-slate-200 bg-slate-50/50">
          {/* Header & Quick switcher */}
          <div className="p-4 border-b border-slate-200 bg-white">
            <p className="font-display text-sm font-bold text-slate-900">Conversations</p>
            <div className="mt-2.5 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                value={searchContact}
                onChange={(e) => setSearchContact(e.target.value)}
                placeholder="Search or enter User ID..."
                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Contact List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {SUGGESTED_CONTACTS.filter(
              (c) =>
                c.name.toLowerCase().includes(searchContact.toLowerCase()) ||
                c.id.includes(searchContact),
            ).map((contact) => {
              const isActive = otherUserId === contact.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => setOtherUserId(contact.id)}
                  className={`w-full text-left rounded-xl p-3 transition flex items-start gap-3 ${
                    isActive
                      ? "bg-blue-50/80 border border-blue-200 shadow-xs"
                      : "hover:bg-slate-100 border border-transparent"
                  }`}
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {contact.name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{contact.name}</p>
                      <span className="text-[10px] font-semibold text-slate-400">ID #{contact.id}</span>
                    </div>
                    <span className="inline-block mt-0.5 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-slate-500 bg-slate-200/60">
                      {contact.role}
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500 truncate">{contact.snippet}</p>
                  </div>
                </button>
              );
            })}

            {/* Custom ID switcher if not matched */}
            {searchContact && !SUGGESTED_CONTACTS.some((c) => c.id === searchContact) && (
              <button
                type="button"
                onClick={() => setOtherUserId(searchContact)}
                className="w-full text-left rounded-xl p-3 bg-white border border-dashed border-slate-300 hover:border-blue-400 text-xs font-medium text-slate-700"
              >
                Chat with User ID: <span className="font-bold text-blue-600">{searchContact}</span>
              </button>
            )}
          </div>

          {/* Quick ID Input Footer */}
          <div className="p-3 border-t border-slate-200 bg-white text-xs">
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Direct User ID</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={otherUserId}
                onChange={(e) => setOtherUserId(e.target.value)}
                className="h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Right Active Chat Pane */}
        <div className="flex flex-col bg-white">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3.5 bg-white">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                {activeContact.name[0]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900">{activeContact.name}</h3>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>User #{otherUserId}</span>
                  <span>•</span>
                  <span>{activeContact.role}</span>
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-400 flex items-center gap-1">
              <ShieldCheck size={14} className="text-emerald-600" />
              <span>Encrypted Chat</span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
            {conversation.isLoading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Loading conversation…
              </div>
            ) : null}

            {(!conversation.data || conversation.data.length === 0) && !conversation.isLoading ? (
              <div className="flex h-full flex-col items-center justify-center text-center p-6">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-3">
                  <MessageSquare size={22} />
                </div>
                <p className="text-sm font-bold text-slate-800">No messages yet with {activeContact.name}</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Send a message below to initiate communication regarding applications, roles, or screening questions.
                </p>
              </div>
            ) : null}

            {(conversation.data ?? []).map((msg) => {
              const isMine = msg.sender?.id === user.userId;
              const senderName = msg.sender
                ? `${msg.sender.firstName} ${msg.sender.lastName}`
                : isMine
                ? "You"
                : "Contact";

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="text-[11px] font-semibold text-slate-500">{senderName}</span>
                    {msg.createdAt && (
                      <span className="text-[10px] text-slate-400">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </div>
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                      isMine
                        ? "bg-blue-600 text-white rounded-tr-xs"
                        : "bg-white border border-slate-200 text-slate-800 rounded-tl-xs"
                    }`}
                  >
                    {msg.content}
                  </div>
                  {isMine && (
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 pr-1">
                      <CheckCheck size={12} className="text-blue-600" /> Sent
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Footer */}
          <div className="border-t border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Type a message to ${activeContact.name}… (Press Enter to send)`}
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
              />
              <Button
                size="md"
                disabled={!content.trim() || sendMutation.isPending}
                onClick={() => sendMutation.mutate()}
                className="shrink-0"
              >
                <span>Send</span>
                <Send size={15} />
              </Button>
            </div>
            {sendMutation.error ? (
              <p className="mt-2 text-xs font-semibold text-red-600">
                {getErrorMessage(sendMutation.error)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

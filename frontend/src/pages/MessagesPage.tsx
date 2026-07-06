import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { api, getErrorMessage } from "../api";
import { RootState } from "../store";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { PageHero, PageShell, UiCard } from "../components/Layout";

type Message = {
  id: number;
  content: string;
  createdAt?: string;
  sender?: { id: number; firstName: string; lastName: string };
  receiver?: { id: number; firstName: string; lastName: string };
};

export function MessagesPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [otherUserId, setOtherUserId] = useState("2");
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const conversation = useQuery({
    queryKey: ["messages", otherUserId],
    queryFn: async () => (await api.get<Message[]>(`/messages/conversation/${otherUserId}`)).data,
    enabled: Boolean(user && otherUserId),
  });

  const sendMutation = useMutation({
    mutationFn: async () => (await api.post<Message>("/messages", { receiverId: Number(otherUserId), content })).data,
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["messages", otherUserId] });
    },
  });

  if (!user) return <Navigate to="/login" replace />;

  return (
    <PageShell>
      <PageHero eyebrow="Network" title="Messages" subtitle="Direct conversations with candidates and employers." />
      <UiCard padding="md">
        <Field label="Conversation with user ID" value={otherUserId} onChange={(e) => setOtherUserId(e.target.value)} />
        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
          {(conversation.data ?? []).map((msg) => (
            <div key={msg.id} className="list-row">
              <p className="body-sm font-semibold">{msg.sender?.firstName} {msg.sender?.lastName}</p>
              <p className="body-md mt-1">{msg.content}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Field label="Message" value={content} onChange={(e) => setContent(e.target.value)} />
          <Button className="self-end" disabled={!content.trim() || sendMutation.isPending} onClick={() => sendMutation.mutate()}>
            Send
          </Button>
        </div>
        {sendMutation.error ? <p className="alert-error mt-2 rounded-xl px-3 py-2 text-sm">{getErrorMessage(sendMutation.error)}</p> : null}
      </UiCard>
    </PageShell>
  );
}

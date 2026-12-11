import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, Send, User, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { api, Post } from "../../api";
import { RootState } from "../../store";
import { Button } from "../Button";
import { UiCard } from "../Layout";

function PostComposer() {
  const user = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const mutation = useMutation({
    mutationFn: async (body: { content: string; jobId?: number }) =>
      (await api.post<Post>("/posts", body)).data,
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  if (!user) {
    return (
      <UiCard padding="md" className="text-center">
        <p className="text-sm font-semibold text-slate-800">Share updates with the engineering community</p>
        <p className="mt-1 text-xs text-slate-500">Sign in to publish career milestones, technical insights, or hiring updates.</p>
        <Link to="/login" className="mt-3.5 inline-block">
          <Button size="sm">Sign In to Post</Button>
        </Link>
      </UiCard>
    );
  }

  return (
    <UiCard padding="md">
      <div className="flex gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 font-bold text-sm text-white">
          {user.name[0]}
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share a career update, engineering tip, or hiring insight…"
            className="input-field min-h-[80px] w-full resize-y rounded-xl p-3 text-sm placeholder:text-slate-400"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Public community feed</span>
            <Button
              size="sm"
              disabled={content.trim().length < 2 || mutation.isPending}
              onClick={() => mutation.mutate({ content: content.trim() })}
            >
              <Send size={14} />
              Post Update
            </Button>
          </div>
        </div>
      </div>
    </UiCard>
  );
}

function PostCard({ post }: { post: Post }) {
  const author = post.author;
  const name = author ? `${author.firstName} ${author.lastName}` : "Member";
  const navigate = useNavigate();

  return (
    <UiCard padding="md">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => author && navigate(`/profile/${author.id}`)}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-bold text-sm text-slate-800 hover:bg-slate-200 transition"
        >
          {name[0]}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => author && navigate(`/profile/${author.id}`)}
                className="font-display text-sm font-bold text-slate-900 hover:text-blue-600 transition"
              >
                {name}
              </button>
              {author?.role && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {author.role.replace("_", " ")}
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400">
              {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "Recently"}
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
            {post.content}
          </p>

          {post.job ? (
            <Link
              to="/jobs"
              className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-blue-300 hover:bg-blue-50/50"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <BriefcaseBusiness size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">{post.job.title}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {post.job.company?.name ?? "Employer"} · {post.job.location ?? "Remote"}
                </p>
              </div>
            </Link>
          ) : null}
        </div>
      </div>
    </UiCard>
  );
}

export function SocialFeed() {
  const posts = useQuery({
    queryKey: ["posts"],
    queryFn: async () => (await api.get<Post[]>("/posts")).data,
  });

  return (
    <div className="card-stack">
      <PostComposer />
      {(posts.data ?? []).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!posts.data?.length && !posts.isLoading ? (
        <UiCard padding="md" className="text-center py-8">
          <p className="text-sm font-semibold text-slate-700">No community posts yet</p>
          <p className="text-xs text-slate-500 mt-1">Be the first to share an engineering or career insight!</p>
        </UiCard>
      ) : null}
    </div>
  );
}

export function ProfileMiniCard() {
  const user = useSelector((state: RootState) => state.auth.user);
  if (!user) {
    return (
      <UiCard padding="md" className="text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-2">
          <User size={22} />
        </div>
        <p className="font-display text-sm font-bold text-slate-900">Guest Visitor</p>
        <p className="text-xs text-slate-500 mt-1">Sign in to track applications, upload your CV, and save jobs.</p>
        <Link to="/login" className="mt-3.5 inline-block w-full">
          <Button size="sm" className="w-full">Sign In / Register</Button>
        </Link>
      </UiCard>
    );
  }

  return (
    <UiCard padding="md">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
          {user.name[0]}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold text-slate-900 truncate">{user.name}</p>
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
          <span className="inline-block mt-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
            {user.role.replace("_", " ")}
          </span>
        </div>
      </div>
      <Link to="/workspace" className="mt-4 block">
        <Button variant="secondary" size="sm" className="w-full">
          Open Workspace
        </Button>
      </Link>
    </UiCard>
  );
}

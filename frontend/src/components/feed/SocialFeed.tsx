import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, Image, Send } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { api, Job, Post, UserResponse } from "../../api";
import { RootState } from "../../store";
import { Button } from "../Button";
import { UiCard } from "../Layout";

function PostComposer() {
  const user = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const mutation = useMutation({
    mutationFn: async (body: { content: string; jobId?: number }) => (await api.post<Post>("/posts", body)).data,
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  if (!user) {
    return (
      <UiCard padding="md" className="text-center">
        <p className="body-md">Share updates, job news, and career insights with the community.</p>
        <Link to="/login" className="mt-4 inline-block">
          <Button>Sign in to post</Button>
        </Link>
      </UiCard>
    );
  }

  return (
    <UiCard padding="md">
      <div className="flex gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full gradient-primary text-sm font-bold text-white">
          {user.name[0]}
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share a career update, hiring news, or skill insight…"
            className="input-field min-h-[88px] w-full resize-y rounded-2xl px-4 py-3 text-sm"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="body-sm flex items-center gap-2">
              <Image size={16} /> Text post
            </span>
            <Button size="sm" disabled={content.trim().length < 2 || mutation.isPending} onClick={() => mutation.mutate({ content: content.trim() })}>
              <Send size={16} />
              Post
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
    <UiCard padding="md" className="animate-enter">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => author && navigate(`/profile/${author.id}`)}
          className="grid size-12 shrink-0 place-items-center rounded-full gradient-primary text-sm font-bold text-white"
        >
          {name[0]}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => author && navigate(`/profile/${author.id}`)} className="heading-card !text-base hover:underline">
              {name}
            </button>
            {author?.role ? (
              <span className="chip-accent rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">{author.role.replace("_", " ")}</span>
            ) : null}
            <span className="body-sm">{post.createdAt ? new Date(post.createdAt).toLocaleString() : "Just now"}</span>
          </div>
          <p className="body-md mt-3 whitespace-pre-wrap text-ink">{post.content}</p>
          {post.job ? (
            <Link to="/jobs" className="mt-4 flex items-center gap-3 rounded-xl border border-brand-steel/50 bg-brand-snow/50 p-3 transition hover:border-brand-teal/30">
              <BriefcaseBusiness size={18} className="text-brand-teal" />
              <div>
                <p className="heading-card !text-sm">{post.job.title}</p>
                <p className="body-sm">{post.job.company?.name ?? "Hiring team"} · {post.job.location ?? "Flexible"}</p>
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
      {posts.isLoading ? <UiCard padding="md"><p className="body-md">Loading feed…</p></UiCard> : null}
      {(posts.data ?? []).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!posts.isLoading && !posts.data?.length ? (
        <UiCard padding="lg" className="text-center">
          <p className="heading-card">No posts yet</p>
          <p className="body-md mt-2">Be the first to share an update on SkillMatch AI.</p>
        </UiCard>
      ) : null}
    </div>
  );
}

export function ProfileMiniCard() {
  const user = useSelector((state: RootState) => state.auth.user);
  const profile = useQuery({
    queryKey: ["profile-me"],
    queryFn: async () => (await api.get<UserResponse>("/users/me")).data,
    enabled: Boolean(user),
  });

  if (!user) {
    return (
      <UiCard padding="md" className="text-center">
        <p className="heading-card">Join SkillMatch AI</p>
        <p className="body-sm mt-2">Connect, post, and apply to roles.</p>
        <Link to="/login" className="mt-4 inline-block"><Button size="sm">Sign in</Button></Link>
      </UiCard>
    );
  }

  const data = profile.data;
  return (
    <UiCard padding="md">
      <div className="flex flex-col items-center text-center">
        <div className="grid size-16 place-items-center rounded-full gradient-primary text-xl font-bold text-white">{user.name[0]}</div>
        <p className="heading-card mt-3">{user.name}</p>
        <p className="body-sm capitalize">{user.role.replace("_", " ").toLowerCase()}</p>
        {data?.bio ? <p className="body-sm mt-3 line-clamp-3">{data.bio}</p> : null}
      </div>
      <div className="mt-4 grid gap-2">
        <Link to="/profile"><Button variant="secondary" className="w-full" size="sm">View profile</Button></Link>
        <Link to="/workspace"><Button variant="outline" className="w-full" size="sm">My workspace</Button></Link>
      </div>
    </UiCard>
  );
}

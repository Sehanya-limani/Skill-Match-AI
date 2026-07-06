import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useParams } from "react-router-dom";
import { api, Post, UserResponse, getErrorMessage } from "../api";
import { RootState, setAuth } from "../store";
import { Button } from "../components/Button";
import { Field, TextArea } from "../components/Field";
import { PageHero, PageShell, UiCard } from "../components/Layout";
import { PageVisual } from "../components/PageVisual";

export function ProfilePage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const me = useSelector((state: RootState) => state.auth.user);
  const userId = id ? Number(id) : me?.userId;
  const isOwn = !id || Number(id) === me?.userId;

  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await api.get<UserResponse>(`/users/${userId}`)).data,
    enabled: Boolean(userId),
  });

  const posts = useQuery({
    queryKey: ["posts-user", userId],
    queryFn: async () => (await api.get<Post[]>(`/posts/user/${userId}`)).data,
    enabled: Boolean(userId),
  });

  const [form, setForm] = useState({ firstName: "", lastName: "", bio: "", phone: "", password: "" });

  useEffect(() => {
    if (!profile.data) return;
    setForm({
      firstName: profile.data.firstName,
      lastName: profile.data.lastName,
      bio: profile.data.bio ?? "",
      phone: profile.data.phone ?? "",
      password: "",
    });
  }, [profile.data]);

  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: async () =>
      (await api.put<UserResponse>("/users/me", {
        firstName: form.firstName,
        lastName: form.lastName,
        email: profile.data!.email,
        password: form.password,
        phone: form.phone || profile.data!.phone,
        bio: form.bio,
        role: profile.data!.role,
      })).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      dispatch(
        setAuth({
          token: me!.token,
          userId: data.id,
          email: data.email,
          name: `${data.firstName} ${data.lastName}`,
          role: data.role,
        }),
      );
      setForm((current) => ({ ...current, password: "" }));
    },
  });

  if (!me && isOwn) return <Navigate to="/login" replace />;
  if (!userId) return <Navigate to="/" replace />;

  const p = profile.data;
  const name = p ? `${p.firstName} ${p.lastName}` : "Member";

  return (
    <PageShell>
      <PageHero
        eyebrow={p?.role?.replace("_", " ") ?? "Profile"}
        title={name}
        subtitle={p?.bio ?? "Professional profile on SkillMatch AI"}
        visual={<PageVisual role="landing" />}
      />
      <div className="split-layout">
        <div className="split-main card-stack">
          {isOwn && p ? (
            <UiCard padding="md">
              <p className="heading-card">Edit profile</p>
              <div className="mt-4 grid gap-3">
                <Field label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                <Field label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                <Field label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <TextArea label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                <Field
                  label="Current password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending || form.password.length < 8}>
                  Save profile
                </Button>
                {updateMutation.error ? <p className="alert-error rounded-xl px-3 py-2 text-sm">{getErrorMessage(updateMutation.error)}</p> : null}
                {updateMutation.isSuccess ? <p className="alert-success rounded-xl px-3 py-2 text-sm">Profile updated.</p> : null}
              </div>
            </UiCard>
          ) : null}
          <UiCard padding="md">
            <p className="heading-card">Activity</p>
            <div className="mt-4 card-stack">
              {(posts.data ?? []).map((post) => (
                <div key={post.id} className="list-row">
                  <p className="body-md whitespace-pre-wrap">{post.content}</p>
                  <p className="body-sm mt-2">{post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}</p>
                </div>
              ))}
              {!posts.data?.length ? <p className="body-sm">No posts yet.</p> : null}
            </div>
          </UiCard>
        </div>
        <aside className="split-side card-stack">
          <UiCard padding="md">
            <p className="eyebrow">Contact</p>
            <p className="body-md mt-2">{p?.email}</p>
            <p className="body-md">{p?.phone}</p>
          </UiCard>
        </aside>
      </div>
    </PageShell>
  );
}

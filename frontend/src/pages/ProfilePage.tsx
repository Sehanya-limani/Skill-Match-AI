import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useParams } from "react-router-dom";
import { Check, Mail, Phone, ShieldCheck, User, Save } from "lucide-react";
import { api, Post, UserResponse, getErrorMessage } from "../api";
import { RootState, setAuth } from "../store";
import { Button } from "../components/Button";
import { Field, TextArea } from "../components/Field";
import { PageHero, PageShell, UiCard } from "../components/Layout";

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
  const [savedSuccess, setSavedSuccess] = useState(false);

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
      (
        await api.put<UserResponse>("/users/me", {
          firstName: form.firstName,
          lastName: form.lastName,
          email: profile.data!.email,
          password: form.password,
          phone: form.phone || profile.data!.phone,
          bio: form.bio,
          role: profile.data!.role,
        })
      ).data,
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
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    },
  });

  if (!me && isOwn) return <Navigate to="/login" replace />;
  if (!userId) return <Navigate to="/" replace />;

  const p = profile.data;
  const name = p ? `${p.firstName} ${p.lastName}` : "Member Profile";

  return (
    <PageShell className="gap-6">
      <PageHero
        eyebrow={p?.role?.replace("_", " ") ?? "Profile"}
        title={name}
        subtitle={p?.bio || "Verified member on the SkillMatch AI talent network."}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Profile Card & Bio */}
        <div className="lg:col-span-4 space-y-4">
          <UiCard padding="md">
            <div className="flex flex-col items-center text-center p-2">
              <div className="flex size-20 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-md shadow-blue-500/20">
                {name[0]}
              </div>
              <h2 className="font-display mt-4 text-lg font-bold text-slate-900">{name}</h2>
              <span className="mt-1 rounded-full bg-blue-50 px-3 py-0.5 text-xs font-bold text-blue-700 ring-1 ring-blue-100">
                {p?.role?.replace("_", " ") ?? "Member"}
              </span>

              <div className="mt-6 w-full space-y-2 border-t border-slate-100 pt-4 text-left text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail size={14} className="text-slate-400" />
                  <span className="truncate">{p?.email}</span>
                </div>
                {p?.phone && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone size={14} className="text-slate-400" />
                    <span>{p.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-600">
                  <ShieldCheck size={14} className="text-emerald-600" />
                  <span>Account Verified</span>
                </div>
              </div>
            </div>
          </UiCard>

          <UiCard padding="md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Activity</p>
            <p className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {posts.data?.length ?? 0}
            </p>
            <p className="text-xs text-slate-500">Community posts published</p>
          </UiCard>
        </div>

        {/* Right Column: Edit Form or Post History */}
        <div className="lg:col-span-8 space-y-4">
          {isOwn && p ? (
            <UiCard padding="md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">Edit Profile</h3>
                  <p className="text-xs text-slate-500">Update your personal details and bio.</p>
                </div>
                {savedSuccess && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <Check size={14} /> Saved successfully!
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="First Name"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  />
                  <Field
                    label="Last Name"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  />
                </div>

                <Field
                  label="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />

                <TextArea
                  label="Bio / Professional Summary"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />

                <Field
                  label="Confirm Current Password (Required to save updates)"
                  type="password"
                  placeholder="Enter current password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />

                {updateMutation.error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {getErrorMessage(updateMutation.error, "Could not update profile. Verify your password.")}
                  </div>
                ) : null}

                <div className="flex justify-end pt-2">
                  <Button
                    disabled={updateMutation.isPending || !form.password}
                    onClick={() => updateMutation.mutate()}
                  >
                    <Save size={16} />
                    {updateMutation.isPending ? "Saving…" : "Save Changes"}
                  </Button>
                </div>
              </div>
            </UiCard>
          ) : null}

          {/* Posts History */}
          <UiCard padding="md">
            <h3 className="font-display text-base font-bold text-slate-900 mb-3">Posts & Updates</h3>
            <div className="space-y-3">
              {(posts.data ?? []).map((post) => (
                <div key={post.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <p className="text-xs text-slate-400">
                    {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "Recent"}
                  </p>
                  <p className="mt-1 text-sm text-slate-800">{post.content}</p>
                </div>
              ))}
              {!posts.data?.length ? (
                <p className="text-xs text-slate-400 py-3 text-center">No posts by this user yet.</p>
              ) : null}
            </div>
          </UiCard>
        </div>
      </div>
    </PageShell>
  );
}

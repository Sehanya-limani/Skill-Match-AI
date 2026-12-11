import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BriefcaseBusiness,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Sparkles,
  User,
  ArrowRight,
  ShieldCheck,
  Moon,
  Sun,
  Menu,
  X,
} from "lucide-react";
import { api, Notification } from "./api";
import { RootState, logout } from "./store";
import { Button } from "./components/Button";
import { Background3D } from "./components/Background3D";
import { LandingPage } from "./pages/LandingPage";
import { JobsPage } from "./pages/JobsPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import { MessagesPage } from "./pages/MessagesPage";
import { ProfilePage } from "./pages/ProfilePage";
import { LoginPage } from "./pages/LoginPage";
import { cn } from "./utils";

const navItems = [
  { label: "Home", path: "/", icon: LayoutDashboard },
  { label: "Find Jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "Workspace", path: "/workspace", icon: ClipboardList, auth: true },
  { label: "Messages", path: "/messages", icon: MessageSquare, auth: true },
];

const publicNavItems = [
  { label: "Home", path: "/", icon: LayoutDashboard },
  { label: "Find jobs", path: "/jobs", icon: BriefcaseBusiness },
];

function App() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("skillmatch.theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthRoute = location.pathname === "/login";

  useEffect(() => {
    localStorage.setItem("skillmatch.theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div className={cn("relative min-h-screen flex flex-col text-slate-900 antialiased", darkMode && "dark-mode")}>
      <Background3D />

      {/* ── Top Header Navigation ── */}
      {!isAuthRoute && <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-950/[0.02] backdrop-blur-xl">
        <div className="relative mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#0f2744] font-bold text-white shadow-lg shadow-[#0f2744]/20">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight text-slate-900">
                SkillMatch <span className="text-violet-600">AI</span>
              </p>
            </div>
          </Link>

          {/* Navigation Items (Desktop) */}
          <nav aria-label="Primary navigation" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-1.5 shadow-xs xl:flex">
            {(user ? navItems.filter((item) => !item.auth || user) : publicNavItems)
              .map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition duration-150",
                      isActive
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    )}
                  >
                    <item.icon size={14} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
          </nav>

          {/* User Profile / Notifications / Auth Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDarkMode((current) => !current)}
              className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700"
              title={darkMode ? "Use light theme" : "Use dark theme"}
              aria-label={darkMode ? "Use light theme" : "Use dark theme"}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {user ? (
              <>
                <NotificationMenu />
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:border-slate-300"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-violet-100 font-bold text-[11px] text-violet-800">
                    {user.name[0]}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[9px] font-bold uppercase text-slate-600">
                    {user.role.replace("_", " ")}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => dispatch(logout())}
                  className="p-1.5 text-slate-400 hover:text-red-600 transition rounded-lg hover:bg-slate-100"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((open) => !open)}
                  className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700 xl:hidden"
                  aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
                <Link to="/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
                <Link to="/login" className="hidden sm:inline-flex"><Button size="sm">Get started</Button></Link>
              </div>
            )}
          </div>

          {!user && mobileMenuOpen && (
            <nav aria-label="Mobile navigation" className="absolute left-4 right-4 top-[4.25rem] grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-950/10 sm:grid-cols-3 xl:hidden">
              {publicNavItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition",
                    location.pathname === item.path ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <item.icon size={16} /> {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>}

      {/* ── Main Router ── */}
      <main className="flex-1 flex flex-col">
        <div key={location.pathname} className="page-enter flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/dashboard" element={<Navigate to="/workspace" replace />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/login" element={user ? <Navigate to="/workspace" replace /> : <LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </main>

      {/* ── Global Footer ── */}
      {!isAuthRoute && <SiteFooter />}

      {/* ── Mobile Navigation Dock ── */}
      {user ? <MobileDock onLogout={() => dispatch(logout())} /> : null}
    </div>
  );
}

function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const notifications = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get<Notification[]>("/notifications/me")).data,
    refetchInterval: 30_000,
  });

  const markRead = useMutation({
    mutationFn: async (id: number) => (await api.patch<Notification>(`/notifications/${id}/read`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllRead = useMutation({
    mutationFn: async () => (await api.patch("/notifications/read-all")).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unread = (notifications.data ?? []).filter((item) => !item.isRead).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs hover:border-slate-300 hover:text-slate-900 transition"
        aria-label="Open notifications"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-[60] w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2">
            <p className="font-display text-xs font-bold text-slate-900">Notifications</p>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                Mark all read
              </button>
            ) : (
              <span className="text-[11px] font-medium text-slate-400">All caught up</span>
            )}
          </div>

          <div className="mt-2 max-h-72 space-y-1 overflow-y-auto">
            {(notifications.data ?? []).slice(0, 8).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => !item.isRead && markRead.mutate(item.id)}
                className={cn(
                  "w-full rounded-lg p-2.5 text-left text-xs transition",
                  item.isRead
                    ? "hover:bg-slate-50 text-slate-600"
                    : "bg-blue-50/70 border border-blue-100 text-slate-900",
                )}
              >
                <p className="font-bold">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{item.message}</p>
              </button>
            ))}
            {!notifications.data?.length && (
              <p className="py-6 text-center text-xs text-slate-400">No notifications yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
            <Sparkles size={14} />
          </div>
          <span className="font-display font-bold text-slate-900">SkillMatch AI</span>
          <span className="text-slate-300">|</span>
          <span>Intelligent Tech Recruitment Platform</span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link to="/" className="hover:text-slate-900 transition">Home</Link>
          <Link to="/jobs" className="hover:text-slate-900 transition">Browse Jobs</Link>
          <Link to="/workspace" className="hover:text-slate-900 transition">Workspace</Link>
          <Link to="/messages" className="hover:text-slate-900 transition">Messages</Link>
        </div>

        <p className="text-slate-400">© 2026 SkillMatch AI. All rights reserved.</p>
      </div>
    </footer>
  );
}

function MobileDock({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const items = [
    { label: "Home", icon: LayoutDashboard, path: "/" },
    { label: "Jobs", icon: BriefcaseBusiness, path: "/jobs" },
    { label: "Workspace", icon: ClipboardList, path: "/workspace" },
    { label: "Profile", icon: User, path: "/profile" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-md md:hidden">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => navigate(item.path)}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-semibold transition",
            location.pathname === item.path ? "text-blue-600 font-bold" : "text-slate-500",
          )}
        >
          <item.icon size={18} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default App;

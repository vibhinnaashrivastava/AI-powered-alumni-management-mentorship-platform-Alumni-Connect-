import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  ShieldCheck,
  LogOut,
  Menu,
  Sparkles,
  BookOpenCheck,
  Handshake,
  Inbox,
  BriefcaseBusiness,
  ClipboardList,
  History,
  Gavel,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/auth";
import NotificationBell from "../components/common/NotificationBell";

const roleLinks = {
  STUDENT: [
    { label: "Overview", to: "/student/dashboard", icon: LayoutDashboard, end: true },
    { label: "Find Mentors", to: "/student/dashboard/mentorship", icon: Handshake },
    { label: "AI Career Guide", to: "/student/dashboard/ai-guide", icon: Sparkles },
    { label: "Alumni Directory", to: "/alumni", icon: Users },
    { label: "Jobs & Internships", to: "/jobs", icon: BriefcaseBusiness },
    { label: "Career Goal", to: "/student/dashboard/career", icon: BookOpenCheck },
    { label: "Events", to: "/events", icon: CalendarDays },
  ],
  ALUMNI: [
    { label: "Overview", to: "/alumni/dashboard", icon: LayoutDashboard, end: true },
    { label: "Mentorship Inbox", to: "/alumni/dashboard/mentorship", icon: Inbox },
    { label: "My Profile", to: "/my-profile", icon: UserRound },
    { label: "Jobs & Internships", to: "/jobs", icon: BriefcaseBusiness },
    { label: "Alumni Directory", to: "/alumni", icon: Users },
    { label: "Events", to: "/events", icon: CalendarDays },
  ],
  FACULTY: [
    { label: "Overview", to: "/faculty/dashboard", icon: LayoutDashboard, end: true },
    { label: "Department Oversight", to: "/faculty/dashboard/oversight", icon: ClipboardList },
    { label: "Alumni Directory", to: "/alumni", icon: Users },
    { label: "Jobs & Internships", to: "/jobs", icon: BriefcaseBusiness },
    { label: "Events", to: "/events", icon: CalendarDays },
  ],
  ADMIN: [
    { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboard, end: true },
    { label: "Verifications", to: "/admin/dashboard/verifications", icon: ShieldCheck },
    { label: "Analytics", to: "/admin/dashboard/analytics", icon: Sparkles },
    { label: "Moderation", to: "/admin/dashboard/moderation", icon: Gavel },
    { label: "Audit Log", to: "/admin/dashboard/audit", icon: History },
    { label: "Jobs & Internships", to: "/jobs", icon: BriefcaseBusiness },
    { label: "Alumni Directory", to: "/alumni", icon: Users },
    { label: "Events", to: "/events", icon: CalendarDays },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = roleLinks[user?.role] || [];

  async function handleLogout() {
    await logout();
    toast.success("You have been signed out.");
    navigate("/login", { replace: true });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <Link
        to="/"
        className="flex items-center gap-3 border-b border-slate-100 px-5 py-5"
      >
        <div className="rounded-xl bg-blue-700 p-2.5 text-white">
          <GraduationCap size={24} />
        </div>
        <div>
          <p className="text-base leading-5 font-extrabold text-[#0B1739]">
            AlumniConnect
          </p>
          <p className="text-[10px] font-medium tracking-wide text-slate-500">
            {user?.role} PORTAL
          </p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <div className="mb-3 rounded-xl bg-slate-50 p-3">
          <p className="truncate text-sm font-semibold text-slate-900">
            {user?.fullName}
          </p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebarContent}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative h-full w-64 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="hidden text-sm font-semibold text-slate-600 sm:block">
            Welcome back, {user?.fullName?.split(" ")[0]}
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
              {user?.fullName
                ?.split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

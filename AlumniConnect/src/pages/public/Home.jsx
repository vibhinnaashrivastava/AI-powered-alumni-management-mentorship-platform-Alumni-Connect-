import {
  ArrowRight,
  Users,
  BriefcaseBusiness,
  HandHeart,
  CalendarDays,
  Network,
  Trophy,
  GraduationCap,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  { value: "2,500+", label: "Alumni members" },
  { value: "150+", label: "Companies represented" },
  { value: "300+", label: "Career opportunities" },
  { value: "80+", label: "Events and reunions" },
];

const features = [
  {
    icon: Users,
    title: "Alumni Network",
    description:
      "Reconnect with graduates and build meaningful professional relationships.",
    color: "bg-blue-100 text-blue-700",
    to: "/alumni",
  },
  {
    icon: BriefcaseBusiness,
    title: "Career Opportunities",
    description:
      "Discover jobs shared by alumni and explore your next career opportunity.",
    color: "bg-violet-100 text-violet-700",
    to: "/jobs",
  },
  {
    icon: HandHeart,
    title: "Give Back",
    description:
      "Support college initiatives and contribute to the next generation.",
    color: "bg-rose-100 text-rose-700",
    to: "/donations",
  },
  {
    icon: CalendarDays,
    title: "Events and Reunions",
    description:
      "Participate in reunions, workshops, and professional development events.",
    color: "bg-amber-100 text-amber-700",
    to: "/events",
  },
  {
    icon: Network,
    title: "Mentorship",
    description:
      "Learn from experienced graduates and share your professional knowledge.",
    color: "bg-emerald-100 text-emerald-700",
    to: "/register",
  },
  {
    icon: Trophy,
    title: "Success Stories",
    description:
      "Celebrate alumni achievements and inspire future graduates.",
    color: "bg-indigo-100 text-indigo-700",
    to: "/stories",
  },
];

export default function Home() {
  return (
    <>
      <section className="overflow-hidden bg-[#0B1739] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-white/5 px-4 py-2 text-sm text-blue-200">
              <GraduationCap size={18} />
              Your community. Your future.
            </div>

            <h1 className="max-w-2xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Once a student,
              <span className="block text-blue-300">
                always a part of us.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Reconnect with classmates, discover career opportunities,
              find mentors, and make a lasting impact on your alma mater.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
              >
                Join the community <ArrowRight size={18} />
              </Link>

              <Link
                to="/alumni"
                className="rounded-xl border border-white/25 px-6 py-3.5 font-semibold hover:bg-white/10"
              >
                Explore alumni
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3 text-sm text-slate-300">
              <div className="flex -space-x-2">
                {["VS", "AK", "RP", "SK"].map((initials) => (
                  <div
                    key={initials}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0B1739] bg-indigo-400 text-xs font-bold text-white"
                  >
                    {initials}
                  </div>
                ))}
              </div>
              One community. Countless possibilities.
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-full bg-blue-500/20 blur-3xl" />

            <div className="relative rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur sm:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">
                    Your alumni community
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    Growing together
                  </h2>
                </div>
                <Network size={27} className="text-blue-300" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5"
                  >
                    <p className="text-2xl font-bold text-blue-300 sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm leading-5 text-slate-300">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-blue-500/10 p-4">
                <MessageCircle size={23} className="text-blue-300" />
                <div>
                  <p className="font-semibold">
                    Your next connection awaits
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    Connect, collaborate, and give back.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-widest text-blue-600 uppercase">
              Everything in one place
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Stay connected beyond graduation
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              A platform built to bring graduates, students, and the
              institution closer together.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div
                    className={`inline-flex rounded-xl p-3 ${feature.color}`}
                  >
                    <Icon size={24} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {feature.description}
                  </p>

                  <Link
                    to={feature.to}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
                  >
                    Explore feature <ArrowRight size={16} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold">
              Your journey with your college doesn't end at graduation.
            </h2>
            <p className="mt-4 leading-7 text-blue-100">
              Build meaningful relationships, share experiences, and create
              opportunities for future graduates.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-blue-800 hover:bg-blue-50"
          >
            Become a member <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
import { GraduationCap, Target, HeartHandshake, Users } from "lucide-react";

const values = [
  {
    icon: Users,
    title: "Community",
    description: "Connect graduates across batches, industries, and locations.",
  },
  {
    icon: Target,
    title: "Career Growth",
    description: "Encourage professional growth through jobs and mentorship.",
  },
  {
    icon: HeartHandshake,
    title: "Giving Back",
    description: "Support institutional initiatives and future students.",
  },
];

export default function About() {
  return (
    <div className="bg-white">
      <section className="bg-[#0B1739] px-5 py-20 text-center text-white">
        <GraduationCap className="mx-auto mb-5 text-blue-300" size={45} />
        <h1 className="text-4xl font-bold sm:text-5xl">
          About AlumniConnect
        </h1>
        <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-300">
          Bringing our institution's graduates, current students, and
          college community together through lifelong connections.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <h2 className="text-3xl font-bold text-slate-900">
          Our mission
        </h2>
        <p className="mt-5 max-w-3xl leading-8 text-slate-600">
          AlumniConnect provides a central platform for alumni registration,
          networking, mentorship, career opportunities, fundraising,
          reunions, and recognition of alumni achievements.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border border-slate-200 p-6">
              <Icon size={30} className="text-blue-700" />
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
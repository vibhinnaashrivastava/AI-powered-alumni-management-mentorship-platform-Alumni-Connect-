import {
  GraduationCap,
  Mail,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = [
  { label: "About us", to: "/about" },
  { label: "Alumni directory", to: "/alumni" },
  { label: "Events & reunions", to: "/events" },
  { label: "Success stories", to: "/stories" },
  { label: "Career opportunities", to: "/jobs" },
  { label: "Support our college", to: "/donations" },
];

export default function Footer() {
  return (
    <footer className="bg-[#0B1739] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="rounded-xl bg-white p-2.5 text-blue-800">
              <GraduationCap size={27} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                AlumniConnect
              </h2>
              <p className="text-xs text-slate-400">
                A lifelong connection to your alma mater
              </p>
            </div>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
            Bringing graduates, students, and the institution together
            through professional networking, mentorship, career
            opportunities, and shared achievements.
          </p>

          <div className="mt-5 space-y-3 text-sm">
            <p className="flex items-center gap-3">
              <MapPin size={17} className="text-blue-300" />
              Government Engineering College
            </p>
            <a
              href="mailto:alumni@example.edu"
              className="flex items-center gap-3 hover:text-white"
            >
              <Mail size={17} className="text-blue-300" />
              alumni@example.edu
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Explore</h3>
          <div className="mt-5 flex flex-col gap-4 text-sm">
            {footerLinks.slice(0, 4).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Get involved</h3>
          <div className="mt-5 flex flex-col gap-4 text-sm">
            {footerLinks.slice(4).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 hover:text-white"
            >
              Contact us <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-slate-400 sm:px-8 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} AlumniConnect. All rights reserved.
          </p>
          <p>One college. Many journeys. A lifelong connection.</p>
        </div>
      </div>
    </footer>
  );
}
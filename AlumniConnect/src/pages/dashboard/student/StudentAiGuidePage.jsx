import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Cpu, Send, ShieldCheck, Sparkles, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import aiGuidanceService from "../../../services/aiGuidanceService";

const FALLBACK_TOPICS = [
  "How should I prepare for SDE interviews?",
  "Give me resume and LinkedIn tips",
  "How do I request mentorship from an alumni?",
  "Data science roadmap for a CSE student",
  "How to build a strong project portfolio for internships?",
  "Cloud and DevOps roadmap",
  "Civil engineering career preparation",
  "Campus placement preparation checklist",
];

export default function StudentAiGuidePage() {
  const [topics, setTopics] = useState(FALLBACK_TOPICS);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    aiGuidanceService
      .getTopics()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setTopics(data);
      })
      .catch(() => {});
  }, []);

  const ask = async (text) => {
    const clean = (text || "").trim();
    if (clean.length < 3) {
      toast.error("Please enter a question (at least 3 characters).");
      return;
    }
    setLoading(true);
    setQuestion(clean);
    try {
      const answer = await aiGuidanceService.ask(clean);
      if (!answer) throw new Error("Empty response");
      setResult(answer);
      setHistory((prev) => [{ question: clean, answer }, ...prev].slice(0, 8));
    } catch (err) {
      toast.error(err.response?.data?.message || "AI Career Guide is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  const modeLabel = {
    "local-rag": "Local RAG (offline)",
    "llm-rag": "LLM + RAG",
    guardrail: "Guardrail",
    offline: "AI Service Offline",
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles size={14} /> Career Guide
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Career Guide</h1>
        <p className="mt-2 max-w-3xl text-slate-500">
          Ask career, resume, interview, internship, project or mentorship questions. Answers come from AlumniConnect&apos;s curated career documents, with sources listed below —
          no internet browsing and no alumni personal data shared.
        </p>
      </div>

      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-900">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0" />
          <p>
            <strong>Human mentor first:</strong> This guide is supplementary and never replaces a verified
            alumni mentor or faculty member. For personalised career decisions,{" "}
            <Link to="/student/dashboard/mentorship" className="font-semibold underline">
              request a mentor
            </Link>
            .
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Suggested questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              disabled={loading}
              onClick={() => ask(topic)}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
            >
              {topic}
            </button>
          ))}
        </div>

        <form
          className="mt-5 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. How should I prepare for a Data Science internship?"
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            maxLength={1000}
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Send size={15} /> {loading ? "Searching knowledge..." : "Ask AI"}
          </button>
        </form>
      </section>

      {result && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheckIcon />
              <h2 className="text-base font-semibold text-slate-900">Answer</h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                result.mode === "llm-rag"
                  ? "bg-emerald-50 text-emerald-700"
                  : result.mode === "offline"
                    ? "bg-amber-50 text-amber-800"
                    : "bg-indigo-50 text-indigo-700"
              }`}
            >
              {result.mode === "offline" ? <AlertTriangle size={13} /> : <Cpu size={13} />}
              {modeLabel[result.mode] || result.mode}
            </span>
          </div>

          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {result.answer}
          </p>

          {result.sources?.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sources ({result.sources.length}) · retrieved by MiniLM embeddings
              </h3>
              <div className="mt-3 space-y-2">
                {result.sources.map((src, idx) => (
                  <div key={`${src.title}-${idx}`} className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-indigo-800">{src.title}</p>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {src.score}% relevance
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{src.snippet}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="mt-4 text-[11px] text-slate-400">
            {result.disclaimer} · Model: {result.model} · {result.engine}
          </p>
        </section>
      )}

      {history.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Recent questions</h2>
          <div className="mt-3 space-y-2">
            {history.slice(1).map((item, idx) => (
              <button
                key={`${item.question}-${idx}`}
                type="button"
                onClick={() => {
                  setQuestion(item.question);
                  setResult(item.answer);
                }}
                className="block w-full rounded-xl border border-slate-100 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50/40"
              >
                {item.question}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function BookOpenCheckIcon() {
  return <BookOpen size={18} className="text-indigo-600" />;
}

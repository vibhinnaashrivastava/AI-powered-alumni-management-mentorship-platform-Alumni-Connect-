import { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    // Contact API will be connected in a later integration step.
    toast("Contact form UI is ready; the API is not connected yet.");
  }

  return (
    <section className="min-h-screen bg-slate-50">
      <div className="bg-[#0B1739] px-5 py-16 text-center text-white">
        <h1 className="text-4xl font-bold">Contact Us</h1>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-300">
          Have a question, suggestion, or collaboration idea? We'd love
          to hear from you.
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="rounded-2xl bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold">Get in touch</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Contact the alumni association team for membership and
            platform-related questions.
          </p>

          <div className="mt-7 space-y-5 text-sm text-slate-600">
            <p className="flex items-start gap-3">
              <Mail className="mt-1 text-blue-700" size={20} />
              <span>
                <strong className="block text-slate-900">Email</strong>
                alumni@example.edu
              </span>
            </p>
            <p className="flex items-start gap-3">
              <MapPin className="mt-1 text-blue-700" size={20} />
              <span>
                <strong className="block text-slate-900">Institution</strong>
                Government Engineering College
              </span>
            </p>
          </div>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7"
        >
          <h2 className="text-xl font-bold">Send us a message</h2>

          <Input
            id="contact-name"
            label="Full name"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Your name"
          />

          <Input
            id="contact-email"
            label="Email address"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            id="contact-subject"
            label="Subject"
            required
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
            placeholder="How can we help?"
          />

          <div>
            <label
              htmlFor="contact-message"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              minLength={10}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Write your message..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <Button type="submit">
            Send message <Send size={17} />
          </Button>
        </form>
      </div>
    </section>
  );
}
import { LoaderCircle } from "lucide-react";

export default function Loader({ label = "Loading...", fullScreen = false }) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-3 text-sm text-slate-600 ${
        fullScreen ? "min-h-screen" : "py-10"
      }`}
    >
      <LoaderCircle size={22} className="animate-spin text-blue-700" />
      <span>{label}</span>
    </div>
  );
}
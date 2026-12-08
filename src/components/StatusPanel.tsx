import type { ReactNode } from "react";

type StatusTone = "loading" | "error" | "success" | "info";
type StatusPanelProps = { children: ReactNode; tone: StatusTone };

const toneClasses: Record<StatusTone, string> = {
  loading: "border-indigo-100 bg-white text-slate-600",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-indigo-100 bg-indigo-50 text-indigo-800",
};

function StatusPanel({ children, tone }: StatusPanelProps) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-6 ${toneClasses[tone]}`}
      role={tone === "error" ? "alert" : "status"} aria-live={tone === "error" ? "assertive" : "polite"}>
      {tone === "loading" ? <span className="mt-1 inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" aria-hidden="true" /> : null}
      <span>{children}</span>
    </div>
  );
}
export default StatusPanel;
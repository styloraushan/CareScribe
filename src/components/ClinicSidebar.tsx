import { useState } from "react";
import {
  Activity,
  CalendarPlus,
  FileText,
  LogOut,
  QrCode,
  Settings,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export function ClinicSidebar() {
  const [qrUrl, setQrUrl] = useState("");
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");
  const active = window.location.pathname;
  const go = (path: string) => window.location.assign(path);
  const logout = async () => {
    await supabase?.auth.signOut();
    window.location.assign("/");
  };
  const appointment = () => {
    window.location.assign("/appointment");
  };
  const qr = async () => {
    window.location.assign("/qrregistration");
  };

  const copyQrLink = async () => {
    if (!qrUrl) return;

    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch (error) {
      console.error("Failed to copy registration link:", error);
      window.alert("Unable to copy link. Please copy the URL manually.");
    }
  };
  const item = (path: string, label: string, Icon: typeof Activity) => (
    <button
      onClick={() => go(path)}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${active === path ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}
    >
      <Icon size={17} />
      {label}
    </button>
  );
  return (
    <aside className="hidden lg:flex h-screen w-64 shrink-0 sticky top-0 flex-col border-r border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 px-2 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white">
          <Stethoscope size={19} />
        </span>
        <div>
          <b>CareScribe</b>
          <p className="text-[11px] text-slate-500">Your clinic’s AI scribe</p>
        </div>
      </div>
      <nav className="mt-7 space-y-1">
        {item("/dashboard", "Dashboard", Activity)}
        {item("/patients", "Patients", Users)}
        {item("/app", "Consultations", Stethoscope)}
        {item("/prescriptions", "Prescriptions", FileText)}
        {item("/settings", "Settings", Settings)}
        <div className="my-3 border-t border-slate-100" />
        <button
          onClick={appointment}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <CalendarPlus size={17} />
          New appointment
        </button>
        <button
          onClick={qr}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <QrCode size={17} />
          QR registration
        </button>
      </nav>
      <button
        onClick={logout}
        className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-red-50 hover:text-red-700"
      >
        <LogOut size={17} />
        Logout
      </button>

      {qrModalOpen && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Patient registration QR</h2>
              <p className="text-xs text-slate-500">Scan or copy the clinic registration link</p>
            </div>

            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
              aria-label="Close QR registration"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid gap-4 p-4">
            <div className="flex justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(qrUrl)}`}
                alt="Patient registration QR code"
                className="h-40 w-40 rounded-xl bg-white p-2"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wide text-slate-400">Registration link</p>
              <p className="mt-1 break-all text-xs font-medium text-slate-700">{qrUrl}</p>
            </div>

            <button
              type="button"
              onClick={copyQrLink}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <QrCode size={16} />
              {copyState === "copied" ? "Link copied" : "Copy link"}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

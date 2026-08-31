import {
  Activity,
  CalendarPlus,
  FileText,
  LogOut,
  QrCode,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export function ClinicSidebar() {
  const active = window.location.pathname;
  const go = (path: string) => window.location.assign(path);
  const logout = async () => {
    await supabase?.auth.signOut();
    window.location.assign("/");
  };
  const appointment = () =>
    window.alert(
      "Appointments are coming next. Select a patient from the registry first.",
    );
  const qr = async () => {
    const { data } = await supabase!
      .from("clinic_members")
      .select("clinics(registration_token)")
      .limit(1)
      .single();
    const token = (
      data?.clinics as unknown as { registration_token?: string } | null
    )?.registration_token;
    if (token) {
      await navigator.clipboard.writeText(
        `${window.location.origin}/register/${token}`,
      );
      window.alert("Patient registration link copied.");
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
    </aside>
  );
}

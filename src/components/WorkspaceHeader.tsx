import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CalendarPlus,
  ChevronDown,
  FileText,
  LogOut,
  MapPin,
  Menu,
  QrCode,
  Settings,
  Stethoscope,
  User,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export function WorkspaceHeader() {
  const [workspace, setWorkspace] = useState({
    clinic: 'CareScribe',
    doctor: '',
    specialization: '',
    city: '',
    logoUrl: '',
  });

  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');

  const menu = useRef<HTMLDivElement>(null);

  const active = window.location.pathname;

  useEffect(() => {
    const load = async () => {
      if (!supabase) return;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [{ data: profile }, { data: member }] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single(),

        supabase
          .from('clinic_members')
          .select('clinics(name,specialization,city,logo_url)')
          .eq('user_id', user.id)
          .limit(1)
          .single(),
      ]);

      const clinic = member?.clinics as unknown as {
        name?: string;
        specialization?: string;
        city?: string;
        logo_url?: string;
      } | null;

      let logoUrl = '';
      if (clinic?.logo_url) {
        try {
          const { data } = await supabase!.storage
            .from('clinic-logos')
            .createSignedUrl(clinic.logo_url, 3600);
          logoUrl = data?.signedUrl || '';
        } catch (err) {
          console.error('Failed to get signed URL for logo:', err);
        }
      }

      setWorkspace({
        clinic: clinic?.name || 'CareScribe',
        doctor:
          profile?.full_name ||
          user.user_metadata?.full_name ||
          '',
        specialization: clinic?.specialization || '',
        city: clinic?.city || '',
        logoUrl,
      });
    };

    load();
  }, []);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (
        menu.current &&
        !menu.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    addEventListener('mousedown', close);

    return () => {
      removeEventListener('mousedown', close);
    };
  }, []);

  const go = (path: string) => {
    setMobileMenu(false);
    setOpen(false);
    window.location.assign(path);
  };

  const logout = async () => {
    await supabase?.auth.signOut();
    window.location.assign('/');
  };

  const appointment = () => {
    setMobileMenu(false);
    window.location.assign('/appointment');
  };

  const qr = async () => {
    setMobileMenu(false);
    window.location.assign('/qrregistration');
  };

  const copyQrLink = async () => {
    if (!qrUrl) return;

    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 1800);
    } catch (error) {
      console.error('Failed to copy registration link:', error);
      window.alert('Unable to copy link. Please copy the URL manually.');
    }
  };

  const navItem = (
    path: string,
    label: string,
    Icon: typeof Activity,
  ) => (
    <button
      type="button"
      onClick={() => go(path)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
        active === path
          ? 'bg-blue-50 text-blue-700'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );

  return (
    <>
      {/* =====================================================
          HEADER
      ====================================================== */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">

        {/* LEFT SIDE */}
        <div className="flex min-w-0 items-center gap-3">

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenu ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>

          {/* Logo */}
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className="flex min-w-0 items-center gap-2"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm overflow-hidden">
  {workspace.logoUrl ? (
    <img
      src={workspace.logoUrl}
      alt={workspace.clinic}
      className="h-full w-full object-cover"
    />
  ) : (
    <Stethoscope size={20} />
  )}
</span>

            <div className="min-w-0 text-left">
              <div className="flex items-center gap-2">
                <p className="truncate font-extrabold tracking-tight text-slate-900">
                  {workspace.clinic}
                </p>

                <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Online
                </span>
              </div>

              <p className="truncate text-xs text-slate-500">
                {workspace.doctor
                  ? `Dr. ${workspace.doctor}`
                  : 'Loading clinician profile…'}
              </p>
            </div>
          </button>
        </div>


        {/* RIGHT SIDE */}
        <div
          ref={menu}
          className="relative flex items-center gap-2"
        >

          {/* Profile */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-left transition hover:bg-slate-100 sm:px-3"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-700">
              <User size={15} />
            </span>

            <span className="hidden sm:block">
              <span className="block text-xs font-semibold text-slate-900">
                Dr. {workspace.doctor || 'Account'}
              </span>

              <span className="block max-w-32 truncate text-[11px] text-slate-500">
                {workspace.clinic}
              </span>
            </span>

            <ChevronDown
              size={16}
              className={`text-slate-500 transition ${
                open ? 'rotate-180' : ''
              }`}
            />
          </button>


          {/* Profile Dropdown */}
          {open && (
            <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">

              <div className="border-b border-slate-100 pb-3">
                <p className="font-semibold text-slate-900">
                  Dr. {workspace.doctor || 'Account'}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {workspace.specialization ||
                    'Clinic member'}
                </p>

                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin size={13} />

                  {workspace.clinic}

                  {workspace.city
                    ? `, ${workspace.city}`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={logout}
                className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>


      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}


      {/* =====================================================
          MOBILE NAVIGATION
      ====================================================== */}
      <aside
        className={`fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-[280px] border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileMenu
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >

        {/* Menu Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">

          <div className="flex items-center gap-2">

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Stethoscope size={19} />
            </div>

            <div>
              <p className="text-sm font-extrabold text-slate-900">
                {workspace.clinic || 'CareScribe'}
              </p>

              <p className="text-[10px] text-slate-500">
                Your clinic's AI scribe
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={() => setMobileMenu(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>

        </div>

        {/* Navigation */}
        <nav className="mt-5 space-y-1">

          {navItem(
            '/dashboard',
            'Dashboard',
            Activity,
          )}

          {navItem(
            '/patients',
            'Patients',
            Users,
          )}

          {navItem(
            '/app',
            'Consultations',
            Stethoscope,
          )}

          {navItem(
            '/prescriptions',
            'Prescriptions',
            FileText,
          )}

          {navItem(
            '/settings',
            'Settings',
            Settings,
          )}

          <div className="my-4 border-t border-slate-100" />

          {/* New Appointment */}
          <button
            type="button"
            onClick={appointment}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <CalendarPlus size={18} />
            New appointment
          </button>

          {/* QR Registration */}
          <button
            type="button"
            onClick={qr}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <QrCode size={18} />
            QR registration
          </button>

        </nav>


        {/* Mobile User Info */}
        <div className="absolute bottom-16 left-4 right-4 rounded-xl bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-900">
            Dr. {workspace.doctor || 'Account'}
          </p>

          <p className="mt-1 truncate text-[11px] text-slate-500">
            {workspace.specialization ||
              workspace.clinic}
          </p>
        </div>


        {/* Mobile Logout */}
        <button
          type="button"
          onClick={logout}
          className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      {qrModalOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-5 shadow-sm sm:px-6">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Patient registration QR</h2>
                <p className="text-sm text-slate-500">Scan or copy the clinic registration link</p>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                aria-label="Close QR registration"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-5 p-5 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
              <div className="flex justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(qrUrl)}`}
                  alt="Patient registration QR code"
                  className="h-48 w-48 rounded-xl bg-white p-2"
                />
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">Registration link</p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-700">{qrUrl}</p>
                </div>

                <button
                  type="button"
                  onClick={copyQrLink}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <QrCode size={16} />
                  {copyState === 'copied' ? 'Link copied' : 'Copy link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
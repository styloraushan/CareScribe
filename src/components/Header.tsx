import React, { useState } from 'react';
import {
  Activity,
  CalendarPlus,
  FileText,
  Hash,
  LogOut,
  Menu,
  QrCode,
  RefreshCw,
  Settings,
  Stethoscope,
  User,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PatientInfo } from '../types';

interface HeaderProps {
  patient: PatientInfo;
  currentStepIndex: number;
  totalSteps: number;
  onReset: () => void;
  clinicName?: string;
  doctorName?: string;
  logoUrl?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  patient,
  currentStepIndex,
  totalSteps,
  onReset,
  clinicName,
  doctorName,
  logoUrl,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');

  const active = window.location.pathname;

  const go = (path: string) => {
    setMobileMenuOpen(false);
    window.location.assign(path);
  };

  const handleReset = () => {
    setMobileMenuOpen(false);
    onReset();
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    onLogout?.();
  };

  const appointment = () => {
    setMobileMenuOpen(false);
    window.location.assign('/appointment');
  };

  const qr = async () => {
    setMobileMenuOpen(false);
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
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
        active === path
          ? 'bg-blue-50 text-blue-700'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <Icon size={17} />
      {label}
    </button>
  );

  return (
    <>
      {/* =====================================================
          HEADER
      ====================================================== */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-sm backdrop-blur-md sm:px-4 lg:px-8 lg:py-3.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">

          {/* LEFT */}
          <div className="flex min-w-0 items-center gap-2.5">

            {/* Mobile Menu */}
            <button
              type="button"
              onClick={() =>
                setMobileMenuOpen(!mobileMenuOpen)
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            {/* Logo */}
            <div className="flex min-w-0 items-center gap-2.5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/30 overflow-hidden">
                {logoUrl ? (
                  <img src={logoUrl} alt={clinicName} className="h-full w-full object-cover" />
                ) : (
                  <Stethoscope className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0">

                <div className="flex items-center gap-2">

                  <span className="max-w-[130px] truncate text-sm font-extrabold tracking-tight text-slate-900 sm:max-w-none sm:text-base md:text-lg">
                    {clinicName || 'CareScribe'}
                  </span>

                  <span className="hidden items-center gap-1 rounded-full border border-emerald-200/60 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-flex">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Online
                  </span>

                </div>

                <p className="max-w-[130px] truncate text-[11px] font-medium text-slate-500 sm:max-w-none sm:text-xs">
                  {doctorName
                    ? `Dr. ${doctorName}`
                    : 'Secure clinical documentation'}
                </p>

              </div>
            </div>
          </div>


          {/* =================================================
              RIGHT - PATIENT
          ================================================= */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">

            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-2 py-1.5 sm:gap-3 sm:px-3.5">

              {/* Patient icon */}
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-700">
                <User className="h-3.5 w-3.5" />
              </div>

              {/* Patient info */}
              <div className="min-w-0 leading-tight">

                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 sm:text-xs">

                  <span className="max-w-[75px] truncate sm:max-w-none">
                    {patient.name}
                  </span>

                  <span className="hidden whitespace-nowrap text-[11px] font-normal text-slate-500 sm:inline">
                    {patient.age} · {patient.gender}
                  </span>

                </div>

                <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500 sm:text-[11px]">

                  <Hash className="h-3 w-3 shrink-0 text-slate-400" />

                  <span className="max-w-[75px] truncate sm:max-w-none">
                    {patient.consultationId}
                  </span>

                </div>

              </div>


              {/* Desktop actions */}
              <div className="hidden items-center gap-1 sm:flex">

                <div className="mx-1 h-6 w-px bg-slate-200" />

                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                  title="Reset consultation workflow"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">
                    New Session
                  </span>
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                    title="Sign out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">
                      Logout
                    </span>
                  </button>
                )}

              </div>

            </div>

          </div>
        </div>
      </header>


      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}


      {/* =====================================================
          MOBILE MENU - SAME STYLE AS WORKSPACE HEADER
      ====================================================== */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-[280px] border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileMenuOpen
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
                {clinicName || 'CareScribe'}
              </p>

              <p className="text-[10px] text-slate-500">
                Your clinic's AI scribe
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>

        </div>


        {/* Doctor */}
        <div className="mt-4 rounded-xl bg-slate-50 p-3">

          <p className="text-[11px] text-slate-500">
            Clinician
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-900">
            {doctorName
              ? `Dr. ${doctorName}`
              : 'Clinical User'}
          </p>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

            <span className="text-[11px] font-medium text-emerald-700">
              Online
            </span>
          </div>

        </div>


        {/* Patient */}

        {/* Navigation */}
        <nav className="mt-5 space-y-1">

          {navItem('/dashboard', 'Dashboard', Activity)}

          {navItem('/patients', 'Patients', Users)}

          {navItem('/app', 'Consultations', Stethoscope)}

          {navItem(
            '/prescriptions',
            'Prescriptions',
            FileText,
          )}

          {navItem('/settings', 'Settings', Settings)}

          <div className="my-3 border-t border-slate-100" />

          <button
            type="button"
            onClick={appointment}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <CalendarPlus size={17} />
            New appointment
          </button>

          <button
            type="button"
            onClick={qr}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <QrCode size={17} />
            QR registration
          </button>

        </nav>


        {/* New Session */}
        <button
          type="button"
          onClick={handleReset}
          className="absolute bottom-16 left-4 right-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          New Session
        </button>


        {/* Logout */}
        {onLogout && (
          <button
            type="button"
            onClick={handleLogout}
            className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={17} />
            Logout
          </button>
        )}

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
                <X className="h-4 w-4" />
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
                  <QrCode className="h-4 w-4" />
                  {copyState === 'copied' ? 'Link copied' : 'Copy link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
import { StrictMode, type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import App from './Router.tsx';
import { PatientRegistration } from './PatientRegistration.tsx';
import { PatientRegistry } from './PatientRegistry.tsx';
import { ClinicSidebar } from './components/ClinicSidebar.tsx';
import { ClinicPage } from './ClinicPage.tsx';
import { PrescriptionsPage } from './prescriptionpage.tsx';
import { WorkspaceHeader } from './components/WorkspaceHeader.tsx';
import { supabase } from './lib/supabase';

import './index.css';

const pathname = window.location.pathname;

const registrationToken = pathname.match(
    /^\/register\/([\w-]+)$/
)?.[1];

const ClinicLayout = ({
    children,
}: {
    children: ReactNode;
}) => {
    return (
        <div className="flex min-h-screen bg-slate-50">
            <ClinicSidebar />

            <div className="min-w-0 flex-1">
                <WorkspaceHeader />

                {children}
            </div>
        </div>
    );
};

function QrRegistrationPage() {
    const [qrUrl, setQrUrl] = useState('');
    const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');

    useEffect(() => {
        const load = async () => {
            if (!supabase) return;

            const { data } = await supabase
                .from('clinic_members')
                .select('clinics(registration_token)')
                .limit(1)
                .single();

            const token = (
                data?.clinics as unknown as {
                    registration_token?: string;
                } | null
            )?.registration_token;

            if (token) {
                setQrUrl(`${window.location.origin}/register/${token}`);
            }
        };

        load();
    }, []);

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

    return (
        <div className="p-4 sm:p-6">
            <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
                    <h1 className="text-2xl font-bold text-slate-900">Patient registration QR</h1>
                    <p className="mt-1 text-sm text-slate-500">Scan the QR code or copy the registration link.</p>
                </div>

                <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[240px_minmax(0,1fr)] md:items-center">
                    <div className="flex justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(qrUrl || window.location.origin)}`}
                            alt="Patient registration QR code"
                            className="h-52 w-52 rounded-xl bg-white p-2"
                        />
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                            <p className="text-[11px] uppercase tracking-wide text-slate-400">Registration link</p>
                            <p className="mt-2 break-all text-sm font-medium text-slate-700">
                                {qrUrl || 'Loading registration link...'}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={copyQrLink}
                            disabled={!qrUrl}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                        >
                            <span>📋</span>
                            {copyState === 'copied' ? 'Link copied' : 'Copy link'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function AppointmentPage() {
    type AppointmentStatus = 'Scheduled' | 'Checked In' | 'Completed' | 'Cancelled';
    type AppointmentType = 'New Consultation' | 'Follow-up' | 'Review';

    type AppointmentRecord = {
        id: string;
        clinic_id: string;
        patient_id: string;
        doctor_id: string;
        appointment_date: string;
        appointment_time: string;
        appointment_type: AppointmentType;
        reason: string | null;
        status: AppointmentStatus;
        created_at: string;
        patient_name?: string;
        doctor_name?: string;
    };

    const [patients, setPatients] = useState<Array<{ id: string; full_name: string }>>([]);
    const [doctors, setDoctors] = useState<Array<{ id: string; full_name: string }>>([]);
    const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
    const [clinicId, setClinicId] = useState<string | null>(null);
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState('09:00');
    const [appointmentType, setAppointmentType] = useState<AppointmentType>('New Consultation');
    const [reason, setReason] = useState('');
    const [status, setStatus] = useState<AppointmentStatus>('Scheduled');
    const [tab, setTab] = useState<'today' | 'upcoming' | 'past'>('today');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentRecord | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const loadData = async () => {
        if (!supabase) return;

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: clinicMemberData } = await supabase
            .from('clinic_members')
            .select('clinic_id')
            .eq('user_id', user.id)
            .limit(1)
            .single();

        if (!clinicMemberData?.clinic_id) return;

        const currentClinicId = clinicMemberData.clinic_id;
        setClinicId(currentClinicId);

        const [{ data: patientData }, { data: clinicMembersData }, { data: appointmentData }] = await Promise.all([
            supabase.from('patients').select('id, full_name').eq('clinic_id', currentClinicId).order('created_at', { ascending: false }),
            supabase.from('clinic_members').select('user_id').eq('clinic_id', currentClinicId),
            supabase.from('appointments').select('*').eq('clinic_id', currentClinicId).order('appointment_date', { ascending: true }).order('appointment_time', { ascending: true }),
        ]);

        const nextPatients = patientData || [];
        const doctorIds = (clinicMembersData || []).map((item: { user_id: string }) => item.user_id);
        const { data: doctorProfiles } = doctorIds.length
            ? await supabase.from('profiles').select('id, full_name').in('id', doctorIds)
            : { data: [] };

        const nextDoctors = (doctorProfiles || []).map((item: { id: string; full_name?: string | null }) => ({
            id: item.id,
            full_name: item.full_name || 'Doctor',
        }));

        const nextAppointments = (appointmentData || []).map((item: AppointmentRecord) => ({
            ...item,
            patient_name: nextPatients.find((patient) => patient.id === item.patient_id)?.full_name || 'Patient',
            doctor_name: nextDoctors.find((doctor) => doctor.id === item.doctor_id)?.full_name || 'Doctor',
        }));

        setPatients(nextPatients);
        setDoctors(nextDoctors);
        setAppointments(nextAppointments);

        if (!selectedPatientId && nextPatients[0]) {
            setSelectedPatientId(nextPatients[0].id);
        }

        if (!selectedDoctorId && nextDoctors[0]) {
            setSelectedDoctorId(nextDoctors[0].id);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setSelectedPatientId((sessionStorage.getItem('CareScribe_new_appointment_patient_id') || patients[0]?.id || ''));
        setSelectedDoctorId(doctors[0]?.id || '');
        setDate(new Date().toISOString().slice(0, 10));
        setTime('09:00');
        setAppointmentType('New Consultation');
        setReason('');
        setStatus('Scheduled');
        setError('');
        sessionStorage.removeItem('CareScribe_new_appointment_patient_id');
    };

    const startConsultation = (patient: { id: string; full_name: string; phone?: string | null; address?: string | null; gender?: string | null; date_of_birth?: string | null; created_at?: string }, appointmentId?: string) => {
        sessionStorage.setItem('CareScribe_selected_patient', JSON.stringify(patient));
        if (appointmentId) {
            sessionStorage.setItem('CareScribe_selected_appointment_id', appointmentId);
        } else {
            sessionStorage.removeItem('CareScribe_selected_appointment_id');
        }
        window.location.assign('/app');
    };

    const cancelAppointment = async (appointmentId: string) => {
        if (!window.confirm('Cancel this appointment?')) return;

        if (!supabase) return;

        const { error } = await supabase
            .from('appointments')
            .update({ status: 'Cancelled' })
            .eq('id', appointmentId);

        if (error) {
            setError(error.message);
            return;
        }

        setSelectedAppointment(null);
        await loadData();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!clinicId || !selectedPatientId || !selectedDoctorId || !date || !time) {
            setError('Please choose a patient, doctor, date and time.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        const payload = {
            clinic_id: clinicId,
            patient_id: selectedPatientId,
            doctor_id: selectedDoctorId,
            appointment_date: date,
            appointment_time: time,
            appointment_type: appointmentType,
            reason: reason.trim() || null,
            status,
        };

        try {
            if (editingId) {
                const { error: updateError } = await supabase!
                    .from('appointments')
                    .update(payload)
                    .eq('id', editingId);

                if (updateError) {
                    setError(updateError.message);
                    return;
                }
            } else {
                const { error: insertError } = await supabase!
                    .from('appointments')
                    .insert(payload);

                if (insertError) {
                    setError(insertError.message);
                    return;
                }
            }

            await loadData();
            resetForm();
        } finally {
            setIsSubmitting(false);
        }
    };

    const visibleAppointments = appointments.filter((appointment) => {
        const today = new Date().toISOString().slice(0, 10);

        if (tab === 'today') {
            return appointment.appointment_date === today && appointment.status !== 'Cancelled';
        }

        if (tab === 'upcoming') {
            return appointment.appointment_date > today && appointment.status !== 'Cancelled';
        }

        return appointment.appointment_date < today || appointment.status === 'Completed' || appointment.status === 'Cancelled';
    });

    return (
        <div className="p-4 sm:p-6">
            <div className="mx-auto max-w-6xl space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
                            <p className="mt-1 text-sm text-slate-500">Manage patient visits and start consultations from the appointment list.</p>
                        </div>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
                    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="text-lg font-semibold text-slate-900">
                            {editingId ? 'Update appointment' : 'New appointment'}
                        </h2>

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="mt-5 space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Patient</label>
                                <select
                                    value={selectedPatientId}
                                    onChange={(event) => setSelectedPatientId(event.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">Select patient</option>
                                    {patients.map((patient) => (
                                        <option key={patient.id} value={patient.id}>
                                            {patient.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Date</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(event) => setDate(event.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Time</label>
                                    <input
                                        type="time"
                                        value={time}
                                        onChange={(event) => setTime(event.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Doctor</label>
                                <select
                                    value={selectedDoctorId}
                                    onChange={(event) => setSelectedDoctorId(event.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">Select doctor</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.id} value={doctor.id}>
                                            {doctor.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Appointment Type</label>
                                <select
                                    value={appointmentType}
                                    onChange={(event) => setAppointmentType(event.target.value as AppointmentType)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="New Consultation">New Consultation</option>
                                    <option value="Follow-up">Follow-up</option>
                                    <option value="Review">Review</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Reason / Chief Complaint</label>
                                <textarea
                                    rows={4}
                                    value={reason}
                                    onChange={(event) => setReason(event.target.value)}
                                    placeholder="Describe the visit reason"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                                <select
                                    value={status}
                                    onChange={(event) => setStatus(event.target.value as AppointmentStatus)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="Checked In">Checked In</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-5 flex gap-3">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                            >
                                {isSubmitting ? 'Saving...' : editingId ? 'Update Appointment' : 'Schedule Appointment'}
                            </button>
                        </div>
                    </form>

                    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-semibold text-slate-900">Appointment schedule</h2>
                            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                                {(['today', 'upcoming', 'past'] as const).map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setTab(item)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                                            tab === item ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            {visibleAppointments.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                                    No {tab} appointments found.
                                </div>
                            )}

                            {visibleAppointments.map((item) => (
                                <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <p className="text-base font-semibold text-slate-900">{item.patient_name}</p>
                                            <p className="mt-1 text-sm text-slate-500">{item.doctor_name}</p>
                                        </div>
                                        <span className="inline-flex w-fit rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                            {item.status}
                                        </span>
                                    </div>

                                    <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                                        <div className="rounded-xl bg-white px-3 py-2">
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Time</span>
                                            <span className="mt-1 block font-medium text-slate-700">{item.appointment_date} · {item.appointment_time}</span>
                                        </div>
                                        <div className="rounded-xl bg-white px-3 py-2">
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Type</span>
                                            <span className="mt-1 block font-medium text-slate-700">{item.appointment_type}</span>
                                        </div>
                                    </div>

                                    {item.reason && (
                                        <p className="mt-3 text-sm text-slate-600">{item.reason}</p>
                                    )}

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedAppointment(item)}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                        >
                                            View
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                const patient = patients.find((entry) => entry.id === item.patient_id);
                                                if (patient) {
                                                    startConsultation(patient, item.id);
                                                }
                                            }}
                                            className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            Start Consultation
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(item.id);
                                                setSelectedPatientId(item.patient_id);
                                                setSelectedDoctorId(item.doctor_id);
                                                setDate(item.appointment_date);
                                                setTime(item.appointment_time);
                                                setAppointmentType(item.appointment_type);
                                                setReason(item.reason || '');
                                                setStatus(item.status);
                                                setError('');
                                            }}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => cancelAppointment(item.id)}
                                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {selectedAppointment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Appointment details</h3>
                                <p className="mt-1 text-sm text-slate-500">{selectedAppointment.patient_name}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedAppointment(null)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                                Close
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-sm text-slate-600">
                            <div className="rounded-xl border border-slate-200 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-slate-400">Doctor</p>
                                <p className="mt-1 font-medium text-slate-700">{selectedAppointment.doctor_name}</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-slate-400">Date & time</p>
                                <p className="mt-1 font-medium text-slate-700">{selectedAppointment.appointment_date} at {selectedAppointment.appointment_time}</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-slate-400">Type</p>
                                <p className="mt-1 font-medium text-slate-700">{selectedAppointment.appointment_type}</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-slate-400">Status</p>
                                <p className="mt-1 font-medium text-slate-700">{selectedAppointment.status}</p>
                            </div>
                            {selectedAppointment.reason && (
                                <div className="rounded-xl border border-slate-200 p-3">
                                    <p className="text-[10px] uppercase tracking-wide text-slate-400">Reason</p>
                                    <p className="mt-1 font-medium text-slate-700">{selectedAppointment.reason}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        {registrationToken ? (
            <PatientRegistration token={registrationToken} />
        ) : pathname === '/patients' ? (
            <ClinicLayout>
                <PatientRegistry />
            </ClinicLayout>
        ) : pathname === '/qrregistration' ? (
            <ClinicLayout>
                <QrRegistrationPage />
            </ClinicLayout>
        ) : pathname === '/appointment' ? (
            <ClinicLayout>
                <AppointmentPage />
            </ClinicLayout>
        ) : pathname === '/prescriptions' ? (
            <ClinicLayout>
                <PrescriptionsPage />
            </ClinicLayout>
        ) : pathname === '/dashboard' ||
          pathname === '/analytics' ||
          pathname === '/settings' ? (
            <ClinicLayout>
                <ClinicPage path={pathname} />
            </ClinicLayout>
        ) : pathname === '/app' ? (
            <App />
        ) : (
            <App />
        )}
    </StrictMode>
);
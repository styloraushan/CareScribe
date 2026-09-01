import {
    CalendarDays,
    CheckCircle2,
    Download,
    Eye,
    FileText,
    Filter,
    Pill,
    Plus,
    Search,
    X,
} from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

type Medication = {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
};

type Prescription = {
    id: string;
    patient: string;
    phone: string;
    age: number;
    gender: string;
    doctor: string;
    date: string;
    status: 'Approved' | 'Draft';
    medications: Medication[];
    instructions: string;
};

type RawPrescription = {
    id: string;
    status: string;
    medications: Medication[] | null;
    instructions: string | null;
    created_at: string | null;
    patient_id: string | null;
    doctor_id: string | null;
};

const formatPrescriptionDate = (value: string | null) => {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
};

const calculateAge = (dateOfBirth: string | null) => {
    if (!dateOfBirth) return 0;

    const dob = new Date(dateOfBirth);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();
    const hasHadBirthday =
        today.getMonth() > dob.getMonth() ||
        (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());

    if (!hasHadBirthday) {
        age -= 1;
    }

    return age;
};

export function PrescriptionsPage() {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<'All' | 'Approved' | 'Draft'>('All');
    const [selected, setSelected] = useState<Prescription | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isLoading, setIsLoading] = useState(true);

    const loadPrescriptions = async () => {
        setIsLoading(true);

        if (!supabase) {
            setPrescriptions([]);
            setIsLoading(false);
            return;
        }

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setPrescriptions([]);
            setIsLoading(false);
            return;
        }

        const { data: membership } = await supabase
            .from('clinic_members')
            .select('clinic_id')
            .eq('user_id', user.id)
            .limit(1)
            .maybeSingle();

        if (!membership?.clinic_id) {
            setPrescriptions([]);
            setIsLoading(false);
            return;
        }

        const { data: rows } = await supabase
            .from('prescriptions')
            .select('id, status, medications, instructions, created_at, patient_id, doctor_id')
            .eq('clinic_id', membership.clinic_id)
            .order('created_at', { ascending: false });

        const patientIds = Array.from(
            new Set((rows ?? []).map((row) => row.patient_id).filter(Boolean) as string[])
        );

        const doctorIds = Array.from(
            new Set((rows ?? []).map((row) => row.doctor_id).filter(Boolean) as string[])
        );

        const [patientResult, doctorResult] = await Promise.all([
            patientIds.length
                ? supabase.from('patients').select('id, full_name, phone, date_of_birth, gender').in('id', patientIds)
                : Promise.resolve({ data: [] as Array<{ id: string; full_name: string; phone: string; date_of_birth: string | null; gender: string | null }> }),
            doctorIds.length
                ? supabase.from('profiles').select('id, full_name').in('id', doctorIds)
                : Promise.resolve({ data: [] as Array<{ id: string; full_name: string | null }> }),
        ]);

        const patientMap = new Map(
            (patientResult.data ?? []).map((patient) => [patient.id, patient])
        );

        const doctorMap = new Map(
            (doctorResult.data ?? []).map((doctor) => [doctor.id, doctor])
        );

        const mapped = (rows ?? []).map((row: RawPrescription) => {
            const patient = patientMap.get(row.patient_id ?? '');
            const doctor = doctorMap.get(row.doctor_id ?? '');
            const medications = Array.isArray(row.medications) ? row.medications : [];

            return {
                id: row.id,
                patient: patient?.full_name ?? 'Unknown patient',
                phone: patient?.phone ?? 'Not available',
                age: patient?.date_of_birth ? calculateAge(patient.date_of_birth) : 0,
                gender: patient?.gender ?? 'Not specified',
                doctor: doctor?.full_name ?? 'Doctor',
                date: formatPrescriptionDate(row.created_at),
                status: row.status === 'Approved' ? 'Approved' : 'Draft',
                medications: medications as Medication[],
                instructions: row.instructions ?? 'No instructions provided.',
            } satisfies Prescription;
        });

        setPrescriptions(mapped);
        setIsLoading(false);
    };

    useEffect(() => {
        void loadPrescriptions();
    }, []);

    const filteredPrescriptions = useMemo(() => {
        return prescriptions.filter((prescription) => {
            const matchesSearch =
                prescription.patient.toLowerCase().includes(search.toLowerCase()) ||
                prescription.id.toLowerCase().includes(search.toLowerCase()) ||
                prescription.medications.some((medicine) =>
                    medicine.name.toLowerCase().includes(search.toLowerCase())
                );

            const matchesStatus =
                status === 'All' || prescription.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [prescriptions, search, status]);

    const totalPages = Math.ceil(filteredPrescriptions.length / itemsPerPage);

    const paginatedPrescriptions = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredPrescriptions.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredPrescriptions, currentPage, itemsPerPage]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, status, itemsPerPage]);

    const startItem =
        filteredPrescriptions.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;

    const endItem = Math.min(currentPage * itemsPerPage, filteredPrescriptions.length);

    const approvePrescription = async (id: string) => {
        if (!supabase) return;

        const { error } = await supabase
            .from('prescriptions')
            .update({ status: 'Approved' })
            .eq('id', id);

        if (error) {
            window.alert(error.message);
            return;
        }

        setSelected(null);
        await loadPrescriptions();
    };

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Pill size={21} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                    Prescriptions
                                </h1>

                                <p className="mt-1 text-sm text-slate-500">
                                    Review and manage prescriptions created from your consultations.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => window.location.assign('/patients')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <Plus size={17} />
                        New prescription
                    </button>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Total prescriptions</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">{prescriptions.length}</p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FileText size={19} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Approved</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {prescriptions.filter((p) => p.status === 'Approved').length}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <CheckCircle2 size={19} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Awaiting review</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {prescriptions.filter((p) => p.status === 'Draft').length}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <FileText size={19} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:w-96">
                            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search patient, medicine or ID..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Filter size={16} className="text-slate-400" />
                            {(['All', 'Approved', 'Draft'] as const).map((item) => (
                                <button
                                    key={item}
                                    onClick={() => setStatus(item)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                        status === item
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="px-5 py-16 text-center text-sm text-slate-500">
                            Loading prescriptions...
                        </div>
                    ) : (
                        <>
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <th className="px-5 py-3.5">Patient</th>
                                            <th className="px-5 py-3.5">Prescription</th>
                                            <th className="px-5 py-3.5">Doctor</th>
                                            <th className="px-5 py-3.5">Date</th>
                                            <th className="px-5 py-3.5">Status</th>
                                            <th className="px-5 py-3.5 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {paginatedPrescriptions.map((prescription) => (
                                            <tr
                                                key={prescription.id}
                                                className="border-b border-slate-100 transition hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                                            {prescription.patient
                                                                .split(' ')
                                                                .map((n) => n[0])
                                                                .slice(0, 2)
                                                                .join('')
                                                                .toUpperCase()}
                                                        </div>

                                                        <div>
                                                            <p className="font-semibold text-slate-900">{prescription.patient}</p>
                                                            <p className="text-xs text-slate-400">{prescription.id}</p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {prescription.medications.map((medicine) => (
                                                            <span
                                                                key={medicine.name}
                                                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                            >
                                                                {medicine.name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">{prescription.doctor}</td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        <CalendarDays size={14} className="text-slate-400" />
                                                        {prescription.date}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {prescription.status === 'Approved' ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                            <CheckCircle2 size={13} />
                                                            Approved
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                                            <FileText size={13} />
                                                            Draft
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <button
                                                        onClick={() => setSelected(prescription)}
                                                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                                    >
                                                        <Eye size={14} />
                                                        {prescription.status === 'Draft' ? 'Review' : 'View'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="space-y-3 p-4 md:hidden">
                                {paginatedPrescriptions.map((prescription) => (
                                    <div key={prescription.id} className="rounded-xl border border-slate-200 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                                    {prescription.patient
                                                        .split(' ')
                                                        .map((n) => n[0])
                                                        .slice(0, 2)
                                                        .join('')
                                                        .toUpperCase()}
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-slate-900">{prescription.patient}</p>
                                                    <p className="text-xs text-slate-400">{prescription.id}</p>
                                                </div>
                                            </div>

                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    prescription.status === 'Approved'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-amber-50 text-amber-700'
                                                }`}
                                            >
                                                {prescription.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {prescription.medications.map((medicine) => (
                                                <span
                                                    key={medicine.name}
                                                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                                                >
                                                    {medicine.name}
                                                </span>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => setSelected(prescription)}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white"
                                        >
                                            <Eye size={14} />
                                            {prescription.status === 'Draft' ? 'Review prescription' : 'View prescription'}
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {filteredPrescriptions.length > 0 && (
                                <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                    <div className="flex items-center gap-3">
                                        <p className="text-xs text-slate-500">
                                            Showing <span className="font-semibold text-slate-700">{startItem}</span> to <span className="font-semibold text-slate-700">{endItem}</span> of <span className="font-semibold text-slate-700">{filteredPrescriptions.length}</span> prescriptions
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <span className="hidden text-xs text-slate-500 sm:block">Rows</span>
                                        <select
                                            value={itemsPerPage}
                                            onChange={(e) => {
                                                setItemsPerPage(Number(e.target.value));
                                                setCurrentPage(1);
                                            }}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        >
                                            <option value={5}>5</option>
                                            <option value={10}>10</option>
                                            <option value={20}>20</option>
                                            <option value={50}>50</option>
                                        </select>
                                        <button
                                            type="button"
                                            disabled={currentPage === 1}
                                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Previous
                                        </button>

                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                                                <button
                                                    key={page}
                                                    type="button"
                                                    onClick={() => setCurrentPage(page)}
                                                    className={`h-9 min-w-9 rounded-lg px-2.5 text-xs font-semibold transition ${
                                                        currentPage === page
                                                            ? 'bg-blue-600 text-white shadow-sm'
                                                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {page}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            disabled={currentPage === totalPages}
                                            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}

                            {!filteredPrescriptions.length && (
                                <div className="px-5 py-16 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                        <Pill size={25} />
                                    </div>

                                    <h3 className="mt-4 font-semibold text-slate-900">No prescriptions found</h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Try another search or change the status filter.
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Pill size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">Prescription</h2>
                                        <p className="text-xs text-slate-400">{selected.id}</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelected(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                                        {selected.patient
                                            .split(' ')
                                            .map((n) => n[0])
                                            .slice(0, 2)
                                            .join('')
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-900">{selected.patient}</p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {selected.age} years · {selected.gender} · {selected.phone}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-900">Medications</h3>
                                    <span className="text-xs text-slate-400">
                                        {selected.medications.length} medication{selected.medications.length !== 1 ? 's' : ''}
                                    </span>
                                </div>

                                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                                    <table className="w-full text-sm">
                                        <thead className="bg-slate-50 text-left text-xs text-slate-500">
                                            <tr>
                                                <th className="p-3">Medicine</th>
                                                <th className="p-3">Dosage</th>
                                                <th className="p-3">Frequency</th>
                                                <th className="p-3">Duration</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {selected.medications.map((medicine) => (
                                                <tr key={medicine.name} className="border-t border-slate-100">
                                                    <td className="p-3 font-semibold text-slate-800">{medicine.name}</td>
                                                    <td className="p-3 text-slate-600">{medicine.dosage}</td>
                                                    <td className="p-3 text-slate-600">{medicine.frequency}</td>
                                                    <td className="p-3 text-slate-600">{medicine.duration}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">Instructions</h3>
                                <p className="mt-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                                    {selected.instructions}
                                </p>
                            </div>

                            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                                <div className="flex gap-3">
                                    <FileText size={18} className="mt-0.5 shrink-0 text-blue-600" />
                                    <div>
                                        <p className="text-sm font-semibold text-blue-900">AI-assisted prescription</p>
                                        <p className="mt-1 text-xs leading-5 text-blue-700">
                                            Medication details were extracted from the consultation. Always review and verify before approval.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                            <button
                                onClick={() => setSelected(null)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Close
                            </button>

                            {selected.status === 'Draft' && (
                                <button
                                    onClick={() => void approvePrescription(selected.id)}
                                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    Approve prescription
                                </button>
                            )}

                            {selected.status === 'Approved' && (
                                <button
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    <Download size={16} />
                                    Download PDF
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
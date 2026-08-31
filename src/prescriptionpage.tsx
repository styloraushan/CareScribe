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
    UserRound,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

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

const prescriptions: Prescription[] = [
    {
        id: 'RX-1001',
        patient: 'Rahul Kumar',
        phone: '+91 98765 43210',
        age: 34,
        gender: 'Male',
        doctor: 'Dr. Raushan Kumar',
        date: '31 Aug 2026',
        status: 'Approved',
        medications: [
            {
                name: 'Dolo 650',
                dosage: '1 tablet',
                frequency: 'Twice daily',
                duration: '5 days',
            },
            {
                name: 'Pan-D',
                dosage: '1 capsule',
                frequency: 'Once daily',
                duration: '5 days',
            },
        ],
        instructions: 'Take medicines as directed by the doctor.',
    },
    {
        id: 'RX-1002',
        patient: 'Priya Sharma',
        phone: '+91 91234 56789',
        age: 29,
        gender: 'Female',
        doctor: 'Dr. Raushan Kumar',
        date: '31 Aug 2026',
        status: 'Draft',
        medications: [
            {
                name: 'Azithromycin 500mg',
                dosage: '1 tablet',
                frequency: 'Once daily',
                duration: '3 days',
            },
        ],
        instructions: 'Complete the prescribed course.',
    },
    {
        id: 'RX-1003',
        patient: 'Amit Singh',
        phone: '+91 99887 66554',
        age: 41,
        gender: 'Male',
        doctor: 'Dr. Raushan Kumar',
        date: '30 Aug 2026',
        status: 'Approved',
        medications: [
            {
                name: 'Cetirizine 10mg',
                dosage: '1 tablet',
                frequency: 'Once daily',
                duration: '5 days',
            },
        ],
        instructions: 'Take at night or as directed.',
    },
];

export function PrescriptionsPage() {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<'All' | 'Approved' | 'Draft'>('All');
    const [selected, setSelected] = useState<Prescription | null>(null);

    const filteredPrescriptions = useMemo(() => {
        return prescriptions.filter((prescription) => {
            const matchesSearch =
                prescription.patient
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                prescription.id
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                prescription.medications.some((medicine) =>
                    medicine.name
                        .toLowerCase()
                        .includes(search.toLowerCase())
                );

            const matchesStatus =
                status === 'All' || prescription.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [search, status]);

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl p-4 sm:p-6">

                {/* Header */}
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

                {/* Stats */}
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total prescriptions
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {prescriptions.length}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FileText size={19} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Approved
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {prescriptions.filter(
                                        (p) => p.status === 'Approved'
                                    ).length}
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
                                <p className="text-sm text-slate-500">
                                    Awaiting review
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {prescriptions.filter(
                                        (p) => p.status === 'Draft'
                                    ).length}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <FileText size={19} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Card */}
                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="relative w-full sm:w-96">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search patient, medicine or ID..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Filter
                                size={16}
                                className="text-slate-400"
                            />

                            {(['All', 'Approved', 'Draft'] as const).map(
                                (item) => (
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
                                )
                            )}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <th className="px-5 py-3.5">
                                        Patient
                                    </th>
                                    <th className="px-5 py-3.5">
                                        Prescription
                                    </th>
                                    <th className="px-5 py-3.5">
                                        Doctor
                                    </th>
                                    <th className="px-5 py-3.5">
                                        Date
                                    </th>
                                    <th className="px-5 py-3.5">
                                        Status
                                    </th>
                                    <th className="px-5 py-3.5 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPrescriptions.map(
                                    (prescription) => (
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
                                                        <p className="font-semibold text-slate-900">
                                                            {
                                                                prescription.patient
                                                            }
                                                        </p>

                                                        <p className="text-xs text-slate-400">
                                                            {prescription.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {prescription.medications.map(
                                                        (medicine) => (
                                                            <span
                                                                key={
                                                                    medicine.name
                                                                }
                                                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                            >
                                                                {
                                                                    medicine.name
                                                                }
                                                            </span>
                                                        )
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {prescription.doctor}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <CalendarDays
                                                        size={14}
                                                        className="text-slate-400"
                                                    />
                                                    {prescription.date}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                {prescription.status ===
                                                'Approved' ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                        <CheckCircle2
                                                            size={13}
                                                        />
                                                        Approved
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                                        <FileText
                                                            size={13}
                                                        />
                                                        Draft
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    onClick={() =>
                                                        setSelected(
                                                            prescription
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                                >
                                                    <Eye size={14} />
                                                    {prescription.status ===
                                                    'Draft'
                                                        ? 'Review'
                                                        : 'View'}
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile */}
                    <div className="space-y-3 p-4 md:hidden">
                        {filteredPrescriptions.map((prescription) => (
                            <div
                                key={prescription.id}
                                className="rounded-xl border border-slate-200 p-4"
                            >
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
                                            <p className="font-semibold text-slate-900">
                                                {prescription.patient}
                                            </p>

                                            <p className="text-xs text-slate-400">
                                                {prescription.id}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            prescription.status ===
                                            'Approved'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-amber-50 text-amber-700'
                                        }`}
                                    >
                                        {prescription.status}
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {prescription.medications.map(
                                        (medicine) => (
                                            <span
                                                key={medicine.name}
                                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                                            >
                                                {medicine.name}
                                            </span>
                                        )
                                    )}
                                </div>

                                <button
                                    onClick={() =>
                                        setSelected(prescription)
                                    }
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white"
                                >
                                    <Eye size={14} />
                                    {prescription.status === 'Draft'
                                        ? 'Review prescription'
                                        : 'View prescription'}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Empty */}
                    {!filteredPrescriptions.length && (
                        <div className="px-5 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <Pill size={25} />
                            </div>

                            <h3 className="mt-4 font-semibold text-slate-900">
                                No prescriptions found
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Try another search or change the status filter.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Prescription Modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Pill size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Prescription
                                        </h2>

                                        <p className="text-xs text-slate-400">
                                            {selected.id}
                                        </p>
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

                            {/* Patient */}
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
                                        <p className="font-semibold text-slate-900">
                                            {selected.patient}
                                        </p>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {selected.age} years ·{' '}
                                            {selected.gender} ·{' '}
                                            {selected.phone}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Medication */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-900">
                                        Medications
                                    </h3>

                                    <span className="text-xs text-slate-400">
                                        {selected.medications.length}{' '}
                                        medication
                                        {selected.medications.length !== 1
                                            ? 's'
                                            : ''}
                                    </span>
                                </div>

                                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                                    <table className="w-full text-sm">
                                        <thead className="bg-slate-50 text-left text-xs text-slate-500">
                                            <tr>
                                                <th className="p-3">
                                                    Medicine
                                                </th>
                                                <th className="p-3">
                                                    Dosage
                                                </th>
                                                <th className="p-3">
                                                    Frequency
                                                </th>
                                                <th className="p-3">
                                                    Duration
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {selected.medications.map(
                                                (medicine) => (
                                                    <tr
                                                        key={medicine.name}
                                                        className="border-t border-slate-100"
                                                    >
                                                        <td className="p-3 font-semibold text-slate-800">
                                                            {medicine.name}
                                                        </td>
                                                        <td className="p-3 text-slate-600">
                                                            {medicine.dosage}
                                                        </td>
                                                        <td className="p-3 text-slate-600">
                                                            {
                                                                medicine.frequency
                                                            }
                                                        </td>
                                                        <td className="p-3 text-slate-600">
                                                            {
                                                                medicine.duration
                                                            }
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Instructions */}
                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    Instructions
                                </h3>

                                <p className="mt-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                                    {selected.instructions}
                                </p>
                            </div>

                            {/* AI Notice */}
                            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                                <div className="flex gap-3">
                                    <FileText
                                        size={18}
                                        className="mt-0.5 shrink-0 text-blue-600"
                                    />

                                    <div>
                                        <p className="text-sm font-semibold text-blue-900">
                                            AI-assisted prescription
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-blue-700">
                                            Medication details were extracted
                                            from the consultation. Always
                                            review and verify before approval.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                            <button
                                onClick={() => setSelected(null)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Close
                            </button>

                            {selected.status === 'Draft' && (
                                <button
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
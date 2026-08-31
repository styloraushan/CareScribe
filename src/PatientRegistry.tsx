import { FormEvent, useEffect, useState } from 'react';
import { Plus, Search, QrCode, Stethoscope } from 'lucide-react';
import { supabase } from './lib/supabase';
type Patient = { id: string; full_name: string; phone: string; gender: string | null;  date_of_birth: string | null; created_at: string };
export function PatientRegistry() {
 const [patients,setPatients]=useState<Patient[]>([]); const [q,setQ]=useState(''); const [show,setShow]=useState(false);
 const load=async()=>{const {data}=await supabase!.from('patients').select('id,full_name,phone,gender,date_of_birth,created_at').order('created_at',{ascending:false});setPatients(data||[])}; useEffect(()=>{load()},[]);
 const start=(p:Patient)=>{sessionStorage.setItem('CareScribe_selected_patient',JSON.stringify(p));window.location.assign('/app')};
 const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const f = new FormData(e.currentTarget);

    const {
        data: { user },
    } = await supabase!.auth.getUser();

    const { data: m } = await supabase!
        .from('clinic_members')
        .select('clinic_id')
        .eq('user_id', user!.id)
        .single();

    await supabase!.from('patients').insert({
        clinic_id: m!.clinic_id,
        full_name: String(f.get('name')),
        phone: String(f.get('phone')),
        date_of_birth: String(f.get('date_of_birth')),
        gender: String(f.get('gender')) || null,
    });

    setShow(false);
    load();
};
 const rows=patients.filter(p=>`${p.full_name} ${p.phone}`.toLowerCase().includes(q.toLowerCase()));
 return (
    <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

            {/* Header */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                Patient Registry
                            </h1>
                            <p className="text-sm text-slate-500">
                                Manage patients and start clinical consultations.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => setShow(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
                >
                    <Plus size={17} />
                    Add patient
                </button>
            </div>

            {/* Stats */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total patients
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {patients.length}
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Stethoscope size={19} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Male patients
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {patients.filter(p => p.gender === 'Male').length}
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                            <span className="text-lg">♂</span>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Female patients
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {patients.filter(p => p.gender === 'Female').length}
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
                            <span className="text-lg">♀</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Card */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Search Header */}
                <div className="border-b border-slate-200 p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="font-semibold text-slate-900">
                                All patients
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Select a patient to start a consultation.
                            </p>
                        </div>

                        <div className="relative w-full sm:w-80">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={q}
                                onChange={e => setQ(e.target.value)}
                                placeholder="Search by name or phone..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <th className="px-5 py-3.5">Patient</th>
                                <th className="px-5 py-3.5">Phone</th>
                                <th className="px-5 py-3.5">Gender</th>
                                  <th className="px-5 py-3.5">date_of_birth</th>
                                    <th className="px-5 py-3.5">age</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map(p => (
                                <tr
                                    key={p.id}
                                    className="border-b border-slate-100 transition hover:bg-slate-50/70"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                                {p.full_name
                                                    .split(' ')
                                                    .map(n => n[0])
                                                    .slice(0, 2)
                                                    .join('')
                                                    .toUpperCase()}
                                            </div>

                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {p.full_name}
                                                </p>

                                                <p className="text-xs text-slate-400">
                                                    Patient
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {p.phone}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                            {p.gender || 'Not specified'}
                                        </span>
                                    </td>


                                       <td className="px-5 py-4">
                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                            {p.date_of_birth || 'Not specified'}
                                        </span>
                                    </td>
<td className="px-5 py-4">
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
        {p.date_of_birth
            ? (() => {
                const dob = new Date(p.date_of_birth);
                const today = new Date();

                let age = today.getFullYear() - dob.getFullYear();

                const hasHadBirthday =
                    today.getMonth() > dob.getMonth() ||
                    (today.getMonth() === dob.getMonth() &&
                        today.getDate() >= dob.getDate());

                if (!hasHadBirthday) {
                    age--;
                }

                return `${age} years`;
            })()
            : 'Not specified'}
    </span>
</td>
                                    <td className="px-5 py-4 text-right">
                                        <button
                                            onClick={() => start(p)}
                                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                                        >
                                            <Stethoscope size={14} />
                                            Start consultation
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {!rows.length && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-5 py-16 text-center"
                                    >
                                        <div className="mx-auto flex max-w-sm flex-col items-center">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                <Search size={24} />
                                            </div>

                                            <h3 className="mt-4 font-semibold text-slate-900">
                                                No patients found
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Try another name or phone number,
                                                or add a new patient.
                                            </p>

                                            <button
                                                onClick={() => setShow(true)}
                                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                            >
                                                <Plus size={16} />
                                                Add patient
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 p-4 md:hidden">
                    {rows.map(p => (
                        <div
                            key={p.id}
                            className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                        {p.full_name
                                            .split(' ')
                                            .map(n => n[0])
                                            .slice(0, 2)
                                            .join('')
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            {p.full_name}
                                        </p>
                                        <p className="text-sm text-slate-500">
                                            {p.phone}
                                        </p>
                                    </div>
                                </div>

                                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                    {p.gender || '—'}
                                </span>
                            </div>

                            <button
                                onClick={() => start(p)}
                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                <Stethoscope size={14} />
                                Start consultation
                            </button>
                        </div>
                    ))}

                    {!rows.length && (
                        <div className="py-12 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <Search size={24} />
                            </div>

                            <h3 className="mt-4 font-semibold text-slate-900">
                                No patients found
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Add a patient to begin a consultation.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Patient Modal */}
            {show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={add}
                        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="border-b border-slate-200 px-6 py-5">
                            <h2 className="text-lg font-bold text-slate-900">
                                Add patient
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Add basic patient information before starting
                                the consultation.
                            </p>
                        </div>

                        <div className="space-y-4 px-6 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Full name
                                </label>

                                <input
                                    required
                                    name="name"
                                    placeholder="e.g. Rahul Kumar"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Phone number
                                </label>

                                <input
                                    required
                                    name="phone"
                                    placeholder="e.g. +91 98765 43210"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
    <label className="mb-1.5 block text-sm font-medium text-slate-700">
        Date of birth
    </label>

    <input
        required
        type="date"
        name="date_of_birth"
        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
</div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Gender
                                </label>

                                <select
                                    name="gender"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">
                                        Select gender
                                    </option>
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setShow(false)}
                                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                Save patient
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    </main>
);
}

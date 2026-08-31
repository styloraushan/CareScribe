import {
    BarChart3,
    FileText,
    Settings,
    Stethoscope,
    Users,
    Clock3,
    CheckCircle2,
    ArrowUpRight,
} from 'lucide-react';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    BarChart,
    Bar,
} from 'recharts';
import { ProfileSettings } from './components/ProfileSettings';

const page = (path: string) =>
    ({
        '/prescriptions': [
            'Prescriptions',
            'Approved prescriptions will appear here.',
            FileText,
        ],
        '/analytics': [
            'Analytics',
            'Clinic activity and documentation insights.',
            BarChart3,
        ],
        '/settings': [
            'Settings',
            'Manage clinic preferences and access.',
            Settings,
        ],
    } as const)[path];

const consultationData = [
    { day: 'Mon', consultations: 8 },
    { day: 'Tue', consultations: 12 },
    { day: 'Wed', consultations: 10 },
    { day: 'Thu', consultations: 15 },
    { day: 'Fri', consultations: 13 },
    { day: 'Sat', consultations: 9 },
    { day: 'Sun', consultations: 5 },
];

const documentationData = [
    { name: 'Completed', value: 72 },
    { name: 'AI Review', value: 18 },
    { name: 'Draft', value: 10 },
];

export function ClinicPage({ path }: { path: string }) {
    if (path === '/dashboard') {
        return (
            <main className="min-h-screen bg-slate-50">
                <div className="mx-auto max-w-7xl p-4 sm:p-6">

                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                Good morning 👋
                            </p>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                                Clinic dashboard
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Your workspace overview for today.
                            </p>
                        </div>

                        <button
                            onClick={() => window.location.assign('/patients')}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                        >
                            <Users size={17} />
                            New patient
                        </button>
                    </div>

                    {/* Stats */}
                    <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Users size={19} />
                                </div>

                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                                    <ArrowUpRight size={13} />
                                    12%
                                </span>
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                Total patients
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                248
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Stethoscope size={19} />
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                Consultations
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                72
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                This week
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                <FileText size={19} />
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                AI drafts
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                18
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Waiting for review
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <CheckCircle2 size={19} />
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                Completed
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                72%
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Documentation rate
                            </p>
                        </div>

                    </section>

                    {/* Charts */}
                    <section className="mt-6 grid gap-6 lg:grid-cols-3">

                        {/* Consultation Chart */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">

                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Consultations
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Consultation activity over the last 7 days.
                                    </p>
                                </div>

                                <div className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
                                    This week
                                </div>
                            </div>

                            <div className="mt-6 h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={consultationData}>
                                        <defs>
                                            <linearGradient
                                                id="consultationGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#2563eb"
                                                    stopOpacity={0.25}
                                                />
                                                <stop
                                                    offset="100%"
                                                    stopColor="#2563eb"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="day"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                        />

                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '12px',
                                                border: '1px solid #e2e8f0',
                                                boxShadow:
                                                    '0 10px 30px rgba(15, 23, 42, 0.08)',
                                            }}
                                        />

                                        <Area
                                            type="monotone"
                                            dataKey="consultations"
                                            stroke="#2563eb"
                                            strokeWidth={2.5}
                                            fill="url(#consultationGradient)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Documentation Chart */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                            <h2 className="font-bold text-slate-900">
                                Documentation status
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Current consultation progress.
                            </p>

                            <div className="mt-6 h-[220px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={documentationData}
                                        layout="vertical"
                                        margin={{
                                            left: 10,
                                            right: 10,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            horizontal={false}
                                        />

                                        <XAxis
                                            type="number"
                                            hide
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            width={80}
                                            tick={{ fontSize: 12 }}
                                        />

                                        <Tooltip
                                            cursor={{ fill: '#f8fafc' }}
                                        />

                                        <Bar
                                            dataKey="value"
                                            fill="#2563eb"
                                            radius={[0, 6, 6, 0]}
                                            barSize={24}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-2 space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500">
                                        Completed
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        72%
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500">
                                        AI review
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        18%
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500">
                                        Draft
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        10%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Bottom Section */}
                    <section className="mt-6 grid gap-6 lg:grid-cols-3">

                        {/* Start Clinic Day */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Stethoscope size={19} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Start your clinic day
                                    </h2>

                                    <p className="text-xs text-slate-500">
                                        Everything you need to begin.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-2">

                                <button
                                    onClick={() =>
                                        window.location.assign('/patients')
                                    }
                                    className="group rounded-xl border border-slate-200 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
                                >
                                    <Users
                                        size={19}
                                        className="text-blue-600"
                                    />

                                    <p className="mt-3 font-semibold text-slate-900">
                                        Open patients
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Register or select a patient.
                                    </p>
                                </button>

                                <button
                                    onClick={() =>
                                        window.location.assign('/app')
                                    }
                                    className="group rounded-xl border border-slate-200 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
                                >
                                    <Stethoscope
                                        size={19}
                                        className="text-blue-600"
                                    />

                                    <p className="mt-3 font-semibold text-slate-900">
                                        Start consultation
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Begin an AI-assisted consultation.
                                    </p>
                                </button>

                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Recent activity
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Latest clinic updates.
                                    </p>
                                </div>

                                <Clock3
                                    size={18}
                                    className="text-slate-400"
                                />
                            </div>

                            <div className="mt-5 space-y-5">

                                <div className="flex gap-3">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-600" />

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Consultation completed
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Rahul Kumar · 5 min ago
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-violet-500" />

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            AI note ready for review
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Priya Sharma · 18 min ago
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Prescription approved
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Amit Singh · 32 min ago
                                        </p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </section>
                </div>
            </main>
        );
    }

    // Settings page
    if (path === '/settings') {
        return <ProfileSettings />;
    }

    const item = page(path);

    if (!item) return null;

    const [title, description, Icon] = item;

    return (
        <main className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-2xl font-bold text-slate-900">
                    {title}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    {description}
                </p>

                <section className="mt-6 grid min-h-[360px] place-items-center rounded-2xl border border-slate-200 bg-white text-center shadow-sm">
                    <div>
                        <Icon
                            size={28}
                            className="mx-auto text-blue-600"
                        />

                        <h2 className="mt-4 font-bold text-slate-900">
                            {title} is being prepared
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            This section will be available soon.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
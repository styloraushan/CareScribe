import {
    BarChart3,
    FileText,
    Settings,
    Stethoscope,
    Users,
    Clock3,
    CheckCircle2,
    ArrowUpRight,
    CalendarDays,
    ClipboardList,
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
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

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

interface ConsultationData {
    day: string;
    consultations: number;
}

interface DocumentationData {
    name: string;
    value: number;
}

interface DashboardStats {
    totalPatients: number;
    thisWeekConsultations: number;
    aiDrafts: number;
    completedRate: number;
    todayAppointments: number;
    pendingPrescriptions: number;
    consultationData: ConsultationData[];
    documentationData: DocumentationData[];
    recentActivity: Array<{ id: string; message: string; patient: string; time: string; type: string }>;
    upcomingAppointments: Array<{ id: string; patientName: string; time: string; type: string; status: string }>;
}

export function ClinicPage({ path }: { path: string }) {
    const [stats, setStats] = useState<DashboardStats>({
        totalPatients: 0,
        thisWeekConsultations: 0,
        aiDrafts: 0,
        completedRate: 0,
        todayAppointments: 0,
        pendingPrescriptions: 0,
        consultationData: [],
        documentationData: [],
        recentActivity: [],
        upcomingAppointments: [],
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (path === '/dashboard') {
            loadDashboardData();
        }
    }, [path]);

    const loadDashboardData = async () => {
        if (!supabase) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Get user's clinic
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: membership } = await supabase
                .from('clinic_members')
                .select('clinic_id')
                .eq('user_id', user.id)
                .limit(1)
                .single();

            if (!membership?.clinic_id) return;

            const clinicId = membership.clinic_id;

            // Fetch total patients
            const { data: patients, count: totalPatients } = await supabase
                .from('patients')
                .select('id', { count: 'exact' })
                .eq('clinic_id', clinicId);

            // Fetch consultations from this week
            const today = new Date();
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

            const { data: consultations } = await supabase
                .from('consultations')
                .select('id, consultation_date, status')
                .eq('clinic_id', clinicId)
                .gte('consultation_date', weekAgo.toISOString());

            const { data: appointments } = await supabase
                .from('appointments')
                .select('id, appointment_date, appointment_time, status, appointment_type, patients(full_name)')
                .eq('clinic_id', clinicId)
                .gte('appointment_date', new Date().toISOString().slice(0, 10))
                .order('appointment_date', { ascending: true })
                .order('appointment_time', { ascending: true });

            const { data: pendingPrescriptionsData, count: pendingPrescriptionsCount } = await supabase
                .from('prescriptions')
                .select('id', { count: 'exact' })
                .eq('clinic_id', clinicId)
                .eq('status', 'Draft');

            // Calculate consultation activity by day
            const consultationByDay: Record<string, number> = {
                Mon: 0,
                Tue: 0,
                Wed: 0,
                Thu: 0,
                Fri: 0,
                Sat: 0,
                Sun: 0,
            };

            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            consultations?.forEach((c) => {
                if (c.consultation_date) {
                    const date = new Date(c.consultation_date);
                    const day = dayNames[date.getDay()];
                    consultationByDay[day] = (consultationByDay[day] || 0) + 1;
                }
            });

            const consultationData = dayNames.map((day) => ({
                day,
                consultations: consultationByDay[day] || 0,
            }));

            // Calculate documentation status
            const completed = consultations?.filter((c) => c.status === 'completed').length || 0;
            const aiReview = consultations?.filter((c) => c.status === 'pending' || c.status === 'ai_review').length || 0;
            const draft = consultations?.filter((c) => c.status === 'draft').length || 0;
            const totalConsultations = consultations?.length || 1;

            const documentationData = [
                { name: 'Completed', value: Math.round((completed / totalConsultations) * 100) },
                { name: 'AI Review', value: Math.round((aiReview / totalConsultations) * 100) },
                { name: 'Draft', value: Math.round((draft / totalConsultations) * 100) },
            ];

            // Fetch recent consultations for activity
            const { data: recentConsultations } = await supabase
                .from('consultations')
                .select('id, consultation_date, status, patients(full_name)')
                .eq('clinic_id', clinicId)
                .order('consultation_date', { ascending: false })
                .limit(3);

            const recentActivity = recentConsultations?.map((c) => {
                const patientName = (c.patients as any)?.full_name || 'Unknown';
                let message = 'Consultation updated';
                let type = 'consultation';

                if (c.status === 'completed') {
                    message = 'Consultation completed';
                    type = 'completed';
                } else if (c.status === 'ai_review' || c.status === 'pending') {
                    message = 'AI note ready for review';
                    type = 'review';
                }

                const time = c.consultation_date
                    ? new Date(c.consultation_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                    : 'now';

                return {
                    id: c.id,
                    message,
                    patient: patientName,
                    time,
                    type,
                };
            }) || [];

            const upcomingAppointments = (appointments || []).slice(0, 3).map((appointment) => ({
                id: appointment.id,
                patientName: (appointment.patients as any)?.full_name || 'Unknown patient',
                time: `${appointment.appointment_date ? new Date(appointment.appointment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''} ${appointment.appointment_time || ''}`,
                type: appointment.appointment_type || 'Consultation',
                status: appointment.status || 'Scheduled',
            }));

            setStats({
                totalPatients: totalPatients || 0,
                thisWeekConsultations: consultations?.length || 0,
                aiDrafts: aiReview,
                completedRate: Math.round((completed / totalConsultations) * 100) || 0,
                todayAppointments: appointments?.filter((appointment) => appointment.appointment_date === new Date().toISOString().slice(0, 10)).length || 0,
                pendingPrescriptions: pendingPrescriptionsCount || pendingPrescriptionsData?.length || 0,
                consultationData,
                documentationData,
                recentActivity,
                upcomingAppointments,
            });
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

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
                                {loading ? '—' : stats.totalPatients}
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
                                {loading ? '—' : stats.thisWeekConsultations}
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
                                {loading ? '—' : stats.aiDrafts}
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
                                {loading ? '—' : `${stats.completedRate}%`}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Documentation rate
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <CalendarDays size={19} />
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                Today visits
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {loading ? '—' : stats.todayAppointments}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Scheduled today
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                                <ClipboardList size={19} />
                            </div>

                            <p className="mt-5 text-sm text-slate-500">
                                Pending scripts
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {loading ? '—' : stats.pendingPrescriptions}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Draft prescriptions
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
                                    <AreaChart data={loading ? [] : stats.consultationData}>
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
                                        data={loading ? [] : stats.documentationData}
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
                                {stats.documentationData.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">
                                            {item.name}
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {loading ? '—' : `${item.value}%`}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Bottom Section */}
                    <section className="mt-6 grid gap-6 lg:grid-cols-3">

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Upcoming visits
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Next appointments today
                                    </p>
                                </div>
                                <CalendarDays size={18} className="text-slate-400" />
                            </div>

                            <div className="mt-5 space-y-4">
                                {loading ? (
                                    <p className="text-xs text-slate-400">Loading schedule...</p>
                                ) : stats.upcomingAppointments.length > 0 ? (
                                    stats.upcomingAppointments.map((appointment) => (
                                        <div key={appointment.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-sm font-semibold text-slate-800">{appointment.patientName}</p>
                                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                                    {appointment.status}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500">{appointment.type}</p>
                                            <p className="mt-2 text-xs font-medium text-slate-700">{appointment.time}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-slate-400">No upcoming appointments.</p>
                                )}
                            </div>
                        </div>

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
                                {loading ? (
                                    <p className="text-xs text-slate-400">Loading activity...</p>
                                ) : stats.recentActivity.length > 0 ? (
                                    stats.recentActivity.map((activity) => (
                                        <div key={activity.id} className="flex gap-3">
                                            <div className={`mt-1 h-2 w-2 rounded-full ${
                                                activity.type === 'completed'
                                                    ? 'bg-blue-600'
                                                    : activity.type === 'review'
                                                    ? 'bg-violet-500'
                                                    : 'bg-emerald-500'
                                            }`} />

                                            <div>
                                                <p className="text-sm font-medium text-slate-800">
                                                    {activity.message}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    {activity.patient} · {activity.time}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-slate-400">No recent activity</p>
                                )}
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
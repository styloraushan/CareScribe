import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, ArrowRight, CheckCircle2, FileText, LockKeyhole, Mic, ShieldCheck, Stethoscope, Zap, Shield, BarChart3, Users, Lock, Settings, Quote } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import ScribeApp from './App';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { PatientRegistry } from './PatientRegistry';
import { PatientRegistration } from './PatientRegistration';
import { LandingNavbar } from './components/LandingNavbar';

type Page = 'home' | 'signin' | 'signup' | 'forgot-password' | 'onboarding' | 'create-clinic' | 'app' | 'patients';
const pageForPath = (path: string): Page => ({ '/signin': 'signin', '/signup': 'signup', '/forgot-password': 'forgot-password', '/onboarding': 'onboarding', '/create-clinic': 'create-clinic', '/app': 'app', '/patients': 'patients' }[path] as Page || 'home');
const navigate = (path: string) => { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')); };
const setError = (e: unknown) => {
  if (e instanceof Error) return e.message;
  if (e && typeof e === 'object' && 'message' in e && typeof e.message === 'string') return e.message;
  return 'Something went wrong. Please try again.';
};

function Brand() { return <button onClick={() => navigate('/')} className="flex items-center gap-3 font-bold text-slate-900"><span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white"><Activity size={24}/></span><span className="text-xl">CareScribe</span></button>; }
function Header() { return <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Brand/><nav className="flex items-center gap-3"><button onClick={() => navigate('/signin')} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Sign in</button><button onClick={() => navigate('/signup')} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">Start for free</button></nav></header>; }

function Landing() {
  return <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900"><LandingNavbar/><main className="pt-8 md:pt-10">
    {/* Hero Section */}

    
<section className="relative mx-auto max-w-6xl overflow-hidden px-5 pb-12 pt-3 text-center sm:pt-3">
  <div className="absolute left-1/2 top-12 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-200/40 blur-3xl" />

  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative"
  >
     <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-bold tracking-wide text-blue-700">
      <span>✦</span>
      AI-powered clinical documentation
    </p>

    <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-slate-950 sm:text-6xl">
      Your AI assistant for{' '}
      <span className="text-blue-600">smarter clinical notes.</span>
    </h1>

    <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
      CareScribe uses AI to turn doctor-patient conversations into accurate
      clinical notes in seconds — helping clinicians spend less time
      documenting and more time caring for patients.
    </p>

    <div className="mt-9 flex justify-center gap-3">
      <button
        onClick={() => navigate('/signup')}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
      >
        Start for free
        <ArrowRight size={17} />
      </button>

      <button
        onClick={() => navigate('/signin')}
        className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
      >
        Sign in
      </button>
    </div>
     <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-400">

      <div className="flex items-center gap-2">
        <span className="text-blue-600">✓</span>
        No credit card required
      </div>

      <div className="flex items-center gap-2">
        <span className="text-blue-600">✓</span>
        Setup in minutes
      </div>

      <div className="flex items-center gap-2">
        <span className="text-blue-600">✓</span>
        Secure clinical workflow
      </div>

    </div>
  </motion.div>
</section>


{/* AI Clinical Documentation Section */}
<section
  id="ai-documentation"
  className="mx-auto max-w-6xl px-5 py-12 md:py-16"
>
  <div className="grid items-center gap-10 lg:grid-cols-2">

    {/* ================= LEFT CONTENT ================= */}
    <motion.div
      initial={{ opacity: 0, x: -25 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      {/* Label */}
      <p className="mb-3 text-sm font-bold uppercase tracking-[.18em] text-blue-700">
        AI Clinical Documentation
      </p>

      {/* Heading */}
      <h2 className="max-w-xl text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
        Turn every consultation into
        <span className="text-blue-600"> a complete clinical record.</span>
      </h2>

      {/* Description */}
      <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
        CareScribe listens to your consultation and automatically transforms
        the conversation into structured SOAP notes and prescription drafts,
        ready for your review.
      </p>

      {/* Features */}
      <div className="mt-7 space-y-5">

        {/* Feature 1 */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
            <Mic className="h-4 w-4" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Capture the consultation
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Record the conversation naturally without interrupting the
              patient or switching between screens.
            </p>
          </div>
        </div>

        {/* Feature 2 */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
            <FileText className="h-4 w-4" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Generate SOAP notes
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Symptoms, observations, assessment and treatment plans are
              organised into a structured clinical note.
            </p>
          </div>
        </div>

        {/* Feature 3 */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
            <CheckCircle2 className="h-4 w-4" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Review & approve
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Review the generated documentation, make any changes, and save
              it directly to the patient's record.
            </p>
          </div>
        </div>

      </div>
    </motion.div>


    {/* ================= RIGHT PREVIEW ================= */}
    <motion.div
      initial={{ opacity: 0, x: 25 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="relative"
    >

      {/* Main Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">

        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Activity className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                Clinical Note
              </p>

              <p className="text-xs text-slate-400">
                Generated by CareScribe AI
              </p>
            </div>

          </div>

          {/* AI Status */}
          <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            AI Generated
          </div>

        </div>


        {/* Patient Information */}
        <div className="flex items-center justify-between px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              RK
            </div>

            <div>
              <p className="font-semibold text-slate-900">
                Rahul Kumar
              </p>

              <p className="text-xs text-slate-500">
                32 years · Male · OPD Visit
              </p>
            </div>

          </div>

          <span className="text-xs text-slate-400">
            Today
          </span>

        </div>


        {/* SOAP CONTENT */}
        <div className="grid gap-3 px-5 pb-4 sm:grid-cols-2">

          {/* Subjective */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

            <div className="mb-3 flex items-center gap-2">

              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                S
              </span>

              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Subjective
              </span>

            </div>

            <p className="text-sm leading-6 text-slate-700">
              Fever and dry cough for 3 days with mild fatigue.
              No breathing difficulty reported.
            </p>

          </div>


          {/* Objective */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

            <div className="mb-3 flex items-center gap-2">

              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                O
              </span>

              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Objective
              </span>

            </div>

            <p className="text-sm leading-6 text-slate-700">
              Temperature 100.4°F · Pulse 82 bpm · SpO₂ 98%.
              Chest examination clear.
            </p>

          </div>


          {/* Assessment */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

            <div className="mb-3 flex items-center gap-2">

              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                A
              </span>

              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Assessment
              </span>

            </div>

            <p className="text-sm leading-6 text-slate-700">
              Acute upper respiratory infection with mild fever.
            </p>

          </div>


          {/* Plan */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

            <div className="mb-3 flex items-center gap-2">

              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                P
              </span>

              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Plan
              </span>

            </div>

            <p className="text-sm leading-6 text-slate-700">
              Rest, hydration, symptomatic treatment and follow-up
              if symptoms worsen.
            </p>

          </div>

        </div>


        {/* ================= PRESCRIPTION ================= */}
        <div className="mx-5 mb-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">

          {/* Prescription Header */}
          <div className="mb-4 flex items-center justify-between">

            <div className="flex items-center gap-2">

              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <FileText className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Prescription
                </p>

                <p className="text-xs text-slate-500">
                  AI-generated draft
                </p>
              </div>

            </div>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-600">
              Ready for review
            </span>

          </div>


          {/* Medicine 1 */}
          <div className="mb-2 flex items-center justify-between rounded-xl bg-white px-4 py-3">

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Paracetamol 650 mg
              </p>

              <p className="mt-1 text-xs text-slate-500">
                1 tablet · Twice daily · 5 days
              </p>
            </div>

            <CheckCircle2 className="h-5 w-5 text-blue-600" />

          </div>


          {/* Medicine 2 */}
          <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3">

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Pantoprazole 40 mg
              </p>

              <p className="mt-1 text-xs text-slate-500">
                1 tablet · Once daily · Before food
              </p>
            </div>

            <CheckCircle2 className="h-5 w-5 text-blue-600" />

          </div>

        </div>

      </div>


      {/* Floating AI Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        viewport={{ once: true }}
        className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:block"
      >

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Zap className="h-4 w-4" />
          </div>

          <div>
            <p className="text-xs font-bold text-slate-900">
              Documentation complete
            </p>

            <p className="text-[11px] text-slate-400">
              SOAP + Prescription generated
            </p>
          </div>

        </div>

      </motion.div>

    </motion.div>

  </div>
</section>

    {/* Core Features Section */}
    <motion.section id="features" className="px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-white" initial={{opacity:0}} whileInView={{opacity:1}} transition={{duration:0.8}} viewport={{once:true}}>
      <div className="max-w-7xl mx-auto"><h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-4">A complete clinic OS, not just a note-taker</h2><p className="text-center text-xl text-slate-600 mb-16 max-w-2xl mx-auto">Everything you need for modern clinical practice in one platform</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{[{icon:Mic,title:'AI Scribe',desc:'Record live consultations. Automatic real-time transcription and SOAP note generation - no typing required.'},{icon:FileText,title:'Auto Prescription Drafting',desc:'Drug names, dosages, frequency, and duration extracted automatically from conversations and formatted for sign-off.'},{icon:Users,title:'Patient Management',desc:'Full patient directory with visit history, QR-code self-registration, and searchable records all in one place.'},{icon:Lock,title:'Secure Record Sharing',desc:'Share visit records via secure expiring links or send PDF summaries directly to patients by email.'},{icon:Settings,title:'Role-Based Access',desc:'Granular permission controls for your team. Staff see only what they need - reception, nurses, doctors.'},{icon:BarChart3,title:'Dashboard & Analytics',desc:'Live stats on patients, visits, and today activity. Know your clinic pulse without leaving the dashboard.'}].map((feature,idx)=>{const Icon=feature.icon;return <motion.div key={idx} className="p-6 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-200 hover:bg-blue-50 transition-all" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{duration:0.6,delay:idx*0.1}} viewport={{once:true}}><Icon className="w-8 h-8 text-blue-600 mb-4"/><h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3><p className="text-slate-600 text-sm">{feature.desc}</p></motion.div>})}</div></div>
    </motion.section>

    {/* How It Works Section */}
    <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16"><p className="text-center text-sm font-bold uppercase tracking-[.18em] text-blue-700">From consultation to record in 4 steps</p><p className="text-center text-lg text-slate-600 mt-2 mb-9">No workflow change, no steep learning curve. We fit into how you already practice.</p><div className="mt-9 grid gap-5 md:grid-cols-4">{[['01','Start a consultation','Select your patient, tap Record, and begin the consultation as you normally would.'],['02','AI transcribes & analyzes','Speech is transcribed in real time. Automatic SOAP note and prescription generation.'],['03','Review, edit & save','Glance over the generated note, make tweaks, then save. Instantly linked to the patient.'],['04','Share with patient','Export branded PDF or send secure link that expires in 7 days. Patients get their record instantly.']].map(([number,title,text])=><motion.div key={number} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{duration:0.6,delay:(parseInt(number)-1)*0.1}} viewport={{once:true}}><span className="text-sm font-bold text-blue-600">{number}</span><p className="mt-3 text-lg font-semibold text-slate-900">{title}</p><p className="mt-2 text-sm text-slate-600">{text}</p></motion.div>)}</div></section>

    {/* Testimonial Section */}
    <motion.section className="px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-slate-50" initial={{opacity:0}} whileInView={{opacity:1}} transition={{duration:0.8}} viewport={{once:true}}>
      <div className="max-w-3xl mx-auto text-center"><Quote className="w-12 h-12 text-blue-600 mx-auto mb-6 opacity-50"/><p className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">"Before this, I was spending 45 minutes after clinic just writing notes. Now I finish the same documentation in 5 minutes while the patient is still in the room. It's genuinely changed how I practice."</p><div className="flex items-center justify-center gap-4"><div className="w-12 h-12 rounded-full bg-blue-600"/><div className="text-left"><p className="font-bold text-slate-900">Dr. Ramesh</p><p className="text-sm text-slate-600">General Physician · Patna</p></div></div></div>
    </motion.section>

    {/* Designed for Clinics Section */}
    <motion.section id="security" className="px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-white" initial={{opacity:0}} whileInView={{opacity:1}} transition={{duration:0.8}} viewport={{once:true}}>
      <div className="max-w-7xl mx-auto"><h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-16">Secure & Private by Design</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">{[{title:'Encrypted Data',desc:'All records encrypted at rest and in transit with hospital-grade security standards.'},{title:'Secure Sharing',desc:'Share visit records via secure expiring links. Your patients\' data stays yours.'},{title:'HIPAA & GDPR Ready',desc:'Built with compliance in mind. Audit logs, access controls, and data privacy features included.'},{title:'Data Ownership',desc:'You own your data completely. No third-party access. Full export and deletion capabilities.'}].map((item,idx)=><motion.div key={idx} className="p-8 rounded-xl border-2 border-slate-200 hover:border-blue-200 transition-all bg-slate-50 hover:bg-blue-50" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{duration:0.6,delay:idx*0.1}} viewport={{once:true}}><h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500"/>{item.title}</h3><p className="text-slate-600">{item.desc}</p></motion.div>)}</div></div>
    </motion.section>

    {/* Pricing Section */}
    <motion.section id="pricing" className="px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-gradient-to-br from-slate-50 to-white" initial={{opacity:0}} whileInView={{opacity:1}} transition={{duration:0.8}} viewport={{once:true}}>
      <div className="max-w-7xl mx-auto"><h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-4">Simple Pricing</h2>
      <p className="text-center text-xl text-slate-600 mb-16">Free to start. No credit card required. Upgrade as you grow.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">{[{name:'Starter',price:'Free',desc:'Perfect for trying CareScribe',features:['Up to 10 consultations/month','Basic SOAP generation','Mobile app access','Patient management']},{name:'Professional',price:'$99',desc:'For growing practices',features:['Unlimited consultations','Advanced analytics','Secure patient sharing','Team collaboration','Priority support'],highlight:true},{name:'Enterprise',price:'Custom',desc:'For large organizations',features:['Custom integrations','Dedicated support','Advanced security','SLA guarantee','Volume pricing']}].map((plan,idx)=><motion.div key={idx} className={`rounded-xl p-8 transition-all ${plan.highlight?'bg-gradient-to-br from-blue-600 to-blue-700 text-white border-2 border-blue-600 shadow-xl md:scale-105':'bg-white border-2 border-slate-200 hover:border-blue-200'}`} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{duration:0.6,delay:idx*0.1}} viewport={{once:true}}><h3 className={`text-2xl font-bold mb-2 ${plan.highlight?'text-white':'text-slate-900'}`}>{plan.name}</h3><p className={`text-sm mb-4 ${plan.highlight?'text-blue-100':'text-slate-600'}`}>{plan.desc}</p><div className="mb-6"><span className={`text-4xl font-bold ${plan.highlight?'text-white':'text-slate-900'}`}>{plan.price}</span>{plan.price!=='Custom'&&<span className={plan.highlight?'text-blue-100':'text-slate-600'}>/month</span>}</div><button onClick={()=>navigate('/signup')} className={`w-full py-3 rounded-lg font-semibold mb-6 transition-all ${plan.highlight?'bg-white text-blue-600 hover:bg-blue-50':'bg-blue-600 text-white hover:bg-blue-700'}`}>Get Started</button><ul className="space-y-3">{plan.features.map((feature,fidx)=><li key={fidx} className="flex items-center gap-2"><CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${plan.highlight?'text-blue-100':'text-blue-600'}`}/><span className={plan.highlight?'text-blue-50':'text-slate-700'}>{feature}</span></li>)}</ul></motion.div>)}</div></div>
    </motion.section>

    {/* Final CTA Section */}
    <section className="mx-auto mb-16 max-w-6xl px-5 py-12"><div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 px-7 py-12 text-center text-white sm:px-12"><h2 className="text-3xl font-bold">Ready to get your time back?</h2><p className="mt-3 text-blue-100">Doctors are reclaiming their evenings with CareScribe. Free to start, no credit card needed. Setup in 2 minutes.</p><button onClick={() => navigate('/signup')} className="mt-7 rounded-xl bg-white px-6 py-3 font-semibold text-blue-600 hover:bg-blue-50">Create your free account</button></div></section>
  </main></div>;
}

function AuthPage({ mode }: { mode: 'signin' | 'signup' | 'forgot-password' }) { const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!supabase) return setMessage('Add your Supabase environment variables first.'); const data = new FormData(event.currentTarget); const email = String(data.get('email')); const password = String(data.get('password')); if (mode === 'signup' && password !== data.get('confirmPassword')) return setMessage('Passwords do not match.'); setBusy(true); setMessage(''); let error: Error | null = null;
  if (mode === 'signin') ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  else if (mode === 'signup') ({ error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: String(data.get('fullName')) }, emailRedirectTo: `${window.location.origin}/signin` } }));
  else ({ error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/signin` }));
  setBusy(false); if (error) return setMessage(error.message); if (mode === 'forgot-password') return setMessage('Check your email for a password-reset link.'); if (mode === 'signup') return setMessage('Check your email to confirm your account, then sign in.'); if (mode === 'signin') window.location.assign('/app'); };
  const title = mode === 'signup' ? 'Create your account' : mode === 'signin' ? 'Welcome back' : 'Reset your password'; 
  return <div className="min-h-screen bg-slate-50 flex flex-col">
    <div className="flex-shrink-0 flex items-center justify-center pt-12 pb-8">
      <Brand/>
    </div>
    <main className="flex-1 mx-auto w-full max-w-md px-5 pb-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">{title}</h1><p className="mt-2 text-sm text-slate-600">{mode === 'forgot-password' ? 'Enter your email and we’ll send a reset link.' : 'Secure access to your CareScribe workspace.'}</p><form onSubmit={submit} className="mt-7 space-y-4">{mode === 'signup' && <Field label="Full name" name="fullName" required/>}<Field label="Email" name="email" type="email" required/>{mode !== 'forgot-password' && <><Field label="Password" name="password" type="password" required/><>{mode === 'signup' && <Field label="Confirm password" name="confirmPassword" type="password" required/>}</></>} {mode === 'signin' && <button type="button" onClick={() => navigate('/forgot-password')} className="block text-sm font-semibold text-blue-600">Forgot password?</button>}<button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'signin' ? 'Sign in' : 'Send reset link'}</button>{message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{message}</p>}</form><p className="mt-6 text-center text-sm text-slate-600">{mode === 'signup' ? 'Already have an account?' : 'New to CareScribe?'} <button onClick={() => navigate(mode === 'signup' ? '/signin' : '/signup')} className="font-semibold text-blue-600">{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p></div></main></div>; }
function Field({ label, name, type = 'text', required = false }: { label: string; name: string; type?: string; required?: boolean }) { return <label className="block text-sm font-medium text-slate-700">{label}<input name={name} type={type} required={required} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none ring-blue-500 focus:ring-2"/></label>; }

function ClinicOnboarding() { return <div className="min-h-screen bg-slate-50 flex flex-col"><div className="flex-shrink-0 flex items-center justify-center pt-12 pb-8"><Brand/></div><main className="flex-1 mx-auto w-full max-w-2xl px-5 pb-12"><div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold text-slate-900">Set up your workspace</h1><p className="mt-2 text-sm text-slate-600">Choose how you will access CareScribe. You can create a clinic or join one after its owner adds your account.</p><div className="mt-7 grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-slate-200 p-5"><Stethoscope className="h-6 w-6 text-blue-600"/><h2 className="mt-4 font-semibold text-slate-900">Create a clinic</h2><p className="mt-1 text-sm text-slate-600">Set up and manage your own clinic workspace.</p><button onClick={() => navigate('/create-clinic')} className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Create clinic</button></div><div className="rounded-xl border border-slate-200 p-5"><Users className="h-6 w-6 text-emerald-600"/><h2 className="mt-4 font-semibold text-slate-900">Join an existing clinic</h2><p className="mt-1 text-sm text-slate-600">Ask the clinic owner to add the email you used to sign up.</p><button onClick={() => window.location.assign('/app')} className="mt-5 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Check clinic access</button></div></div><button onClick={() => supabase?.auth.signOut().then(() => window.location.assign('/'))} className="mt-6 text-sm font-semibold text-slate-600 hover:text-slate-900">Sign out</button></div></main></div>; }

function CreateClinic({ user }: { user: User }) { const [busy, setBusy] = useState(false); const [error, setErrorMessage] = useState(''); const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!supabase) return; setBusy(true); setErrorMessage(''); const data = new FormData(event.currentTarget); const doctorName = String(data.get('doctorName')); const clinic = { name: String(data.get('name')), owner_id: user.id, specialization: String(data.get('specialization')), phone: String(data.get('phone')), email: String(data.get('email')), address: String(data.get('address')), city: String(data.get('city')), state: String(data.get('state')) }; const { data: created, error: clinicError } = await supabase.from('clinics').insert(clinic).select('id').single(); if (clinicError || !created) { setBusy(false); return setErrorMessage(setError(clinicError)); }
  const { error: memberError } = await supabase.from('clinic_members').insert({ clinic_id: created.id, user_id: user.id, role: 'owner' }); if (memberError) { setBusy(false); return setErrorMessage(setError(memberError)); }
  await supabase.from('profiles').upsert({ id: user.id, full_name: doctorName, phone: clinic.phone });
  const logo = data.get('logo') as File; if (logo?.size) { const path = `${created.id}/${Date.now()}-${logo.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`; const { error: uploadError } = await supabase.storage.from('clinic-logos').upload(path, logo); if (uploadError) { setBusy(false); return setErrorMessage(`Clinic created, but logo upload failed: ${uploadError.message}`); } const { error: logoError } = await supabase.from('clinics').update({ logo_url: path }).eq('id', created.id); if (logoError) { setBusy(false); return setErrorMessage(`Clinic created, but logo could not be saved: ${logoError.message}`); } } setBusy(false); window.location.assign('/app'); };
 return <div className="min-h-screen bg-slate-50 flex flex-col">
    <div className="flex-shrink-0 flex items-center justify-center pt-12 pb-8">
      <Brand/>
    </div>
    <main className="flex-1 mx-auto w-full max-w-2xl px-5 pb-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><CheckCircle2/></span><div><h1 className="text-2xl font-bold">Create your clinic</h1><p className="mt-1 text-sm text-slate-600">This sets up your secure CareScribe workspace.</p></div></div><form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2"><Field label="Clinic name" name="name" required/><Field label="Doctor name" name="doctorName" required/><Field label="Specialization" name="specialization" required/><Field label="Phone" name="phone"/><Field label="Email" name="email" type="email" required/><Field label="City" name="city"/><div className="sm:col-span-2"><Field label="Address" name="address"/></div><Field label="State" name="state"/><label className="block text-sm font-medium text-slate-700">Clinic logo<input name="logo" type="file" accept="image/*" className="mt-1.5 block w-full text-sm"/></label><button disabled={busy} className="sm:col-span-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? 'Creating clinic…' : 'Create Clinic'}</button>{error && <p className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}</form></div></main></div>; }

export default function Router() { const [page, setPage] = useState(pageForPath(window.location.pathname)); const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true); const [hasClinic, setHasClinic] = useState(false); useEffect(() => { const onPop = () => setPage(pageForPath(window.location.pathname)); addEventListener('popstate', onPop); if (!supabase) { setLoading(false); return () => removeEventListener('popstate', onPop); } const check = async (current: User | null) => { setUser(current); if (current) { const { data } = await supabase.from('clinic_members').select('clinic_id').eq('user_id', current.id).limit(1); setHasClinic(Boolean(data?.length)); } else setHasClinic(false); setLoading(false); }; supabase.auth.getUser().then(({ data }) => check(data.user)); const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => check(session?.user ?? null)); return () => { removeEventListener('popstate', onPop); listener.subscription.unsubscribe(); }; }, []); useEffect(() => { if (!loading && (page === 'app' || page === 'onboarding' || page === 'create-clinic')) { if (!user) navigate('/signin'); else if (page === 'app' && !hasClinic) navigate('/onboarding'); else if ((page === 'onboarding' || page === 'create-clinic') && hasClinic) navigate('/app'); } else if (!loading && page === 'patients' && !user) navigate('/signin'); }, [loading, page, user, hasClinic]); if (loading && (page === 'app' || page === 'onboarding' || page === 'create-clinic')) return <div className="grid min-h-screen place-items-center text-slate-600">Loading your workspace…</div>; if (!isSupabaseConfigured && page !== 'home') return <div className="grid min-h-screen place-items-center bg-slate-50 p-5"><div className="max-w-md rounded-2xl bg-white p-7 text-center shadow-sm"><LockKeyhole className="mx-auto text-blue-600"/><h1 className="mt-4 text-xl font-bold">Configure Supabase</h1><p className="mt-2 text-slate-600">Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then apply the included migration.</p></div></div>; if (page === 'signin' || page === 'signup' || page === 'forgot-password') return <AuthPage mode={page}/>; if (page === 'onboarding' && user) return <ClinicOnboarding/>; if (page === 'create-clinic' && user) return <CreateClinic user={user}/>; if (page === 'patients') { if (!user) navigate('/signin'); else return <PatientRegistry/>; } if (page === 'app' && user && hasClinic) return <ScribeApp/>; return <Landing/>; }



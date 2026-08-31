import React from 'react';
import { LandingNavbar } from './components/LandingNavbar';
import { motion } from 'motion/react';
import { CheckCircle2, Zap, Shield, BarChart3, ArrowRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <LandingNavbar />

      {/* Hero Section */}
      <motion.section
        id="hero"
        className="relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20 md:py-32"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <motion.h1
              className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              AI-Powered Clinical Documentation
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl text-slate-600 mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              Transform clinical consultations into comprehensive SOAP notes and prescriptions in seconds.
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <button className="px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg hover:shadow-xl transition-all">
                Start for Free
              </button>
              <button className="px-8 py-3 text-lg font-semibold text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-all">
                Schedule Demo
              </button>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        id="features"
        className="px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-16">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Zap, title: 'Lightning Fast', desc: 'Generate notes in seconds' },
              { icon: CheckCircle2, title: 'Accurate', desc: 'Clinically validated AI' },
              { icon: Shield, title: 'Secure', desc: 'HIPAA & GDPR compliant' },
              { icon: BarChart3, title: 'Analytics', desc: 'Track practice metrics' },
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={idx}
                  className="p-6 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-200 hover:bg-blue-50 transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Icon className="w-8 h-8 text-blue-600 mb-4" />
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-slate-600">{feature.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* How It Works Section */}
      <motion.section
        id="how-it-works"
        className="px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-gradient-to-br from-slate-50 to-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-16">
            How It Works
          </h2>
          <div className="space-y-8 max-w-3xl mx-auto">
            {[
              { step: 1, title: 'Record Consultation', desc: 'Start recording your patient consultation' },
              { step: 2, title: 'AI Transcription', desc: 'Real-time transcription and clinical extraction' },
              { step: 3, title: 'SOAP Generation', desc: 'Automated SOAP note creation' },
              { step: 4, title: 'Review & Adjust', desc: 'Review and make final adjustments' },
              { step: 5, title: 'Save & Send', desc: 'Save to records or send prescriptions' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="flex gap-6 items-start"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
                  {item.step}
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Security Section */}
      <motion.section
        id="security"
        className="px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-16">
            Enterprise Security
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {[
              { title: 'HIPAA Compliant', items: ['Encrypted data at rest', 'Secure data transmission', 'Audit logging'] },
              { title: 'GDPR Ready', items: ['Data privacy controls', 'User consent management', 'Export capabilities'] },
              { title: 'SOC 2 Certified', items: ['Security monitoring', 'Regular penetration testing', 'Incident response'] },
              { title: 'Data Ownership', items: ['You own your data', 'No third-party sharing', 'Easy export & deletion'] },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="p-8 rounded-xl border-2 border-slate-200 hover:border-blue-200 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  {item.title}
                </h3>
                <ul className="space-y-3">
                  {item.items.map((subitem, sidx) => (
                    <li key={sidx} className="flex items-center gap-2 text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {subitem}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Pricing Section */}
      <motion.section
        id="pricing"
        className="px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-gradient-to-br from-slate-50 to-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-center text-slate-900 mb-4">
            Simple Pricing
          </h2>
          <p className="text-center text-xl text-slate-600 mb-16">
            Choose the plan that fits your practice
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: 'Free', desc: 'Perfect for trying Nurser', features: ['Up to 10 consultations/month', 'Basic SOAP generation', 'Mobile app access'] },
              { name: 'Professional', price: '$99', desc: 'For growing practices', features: ['Unlimited consultations', 'Advanced analytics', 'Team collaboration', 'Priority support'], highlight: true },
              { name: 'Enterprise', price: 'Custom', desc: 'For large organizations', features: ['Custom integration', 'Dedicated support', 'Advanced security', 'SLA guarantee'] },
            ].map((plan, idx) => (
              <motion.div
                key={idx}
                className={`rounded-xl p-8 transition-all ${
                  plan.highlight
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white border-2 border-blue-600 shadow-xl md:scale-105'
                    : 'bg-white border-2 border-slate-200 hover:border-blue-200'
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <h3 className={`text-2xl font-bold mb-2 ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-4 ${plan.highlight ? 'text-blue-100' : 'text-slate-600'}`}>{plan.desc}</p>
                <div className="mb-6">
                  <span className={`text-4xl font-bold ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>
                    {plan.price}
                  </span>
                  {plan.price !== 'Custom' && <span className={plan.highlight ? 'text-blue-100' : 'text-slate-600'}>/month</span>}
                </div>
                <button
                  className={`w-full py-3 rounded-lg font-semibold mb-6 transition-all ${
                    plan.highlight
                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Get Started
                </button>
                <ul className="space-y-3">
                  {plan.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-center gap-2">
                      <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${plan.highlight ? 'text-blue-100' : 'text-blue-600'}`} />
                      <span className={plan.highlight ? 'text-blue-50' : 'text-slate-700'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-gradient-to-r from-blue-600 to-blue-700 text-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            className="text-3xl md:text-5xl font-extrabold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Ready to transform your clinical workflow?
          </motion.h2>
          <motion.p
            className="text-xl text-blue-100 mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Join hundreds of clinics already using Nurser to streamline documentation.
          </motion.p>
          <motion.button
            className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold bg-white text-blue-600 rounded-lg shadow-lg hover:shadow-xl transition-all"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start for Free <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <span className="font-bold">N</span>
                </div>
                <span className="font-bold text-white">Nurser</span>
              </div>
              <p className="text-sm">AI-powered clinical documentation platform.</p>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Contact'] },
            ].map((col, idx) => (
              <div key={idx}>
                <h4 className="font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link, lidx) => (
                    <li key={lidx}>
                      <a href="#" className="hover:text-white transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Nurser. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

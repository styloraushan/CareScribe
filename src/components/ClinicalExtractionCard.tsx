import React from 'react';
import { motion } from 'motion/react';
import {
  Stethoscope,
  Clock,
  Activity,
  AlertCircle,
  HeartPulse,
  History,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { ClinicalExtractionData, StepId } from '../types';
import { AIProcessingStatus } from './AIProcessingStatus';

interface ClinicalExtractionCardProps {
  data: ClinicalExtractionData;
  completedSteps: StepId[];
  onContinue: () => void;
}

export const ClinicalExtractionCard: React.FC<ClinicalExtractionCardProps> = ({
  data,
  completedSteps,
  onContinue,
}) => {
  const cards = [
    {
      id: 'chief-complaint',
      title: 'CHIEF COMPLAINT',
      icon: AlertCircle,
      color: 'text-red-600 bg-red-50 border-red-200',
      content: (
        <div className="space-y-1.5">
          {data.chiefComplaint.map((item, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-800 border border-red-200/90 rounded-lg text-xs font-bold mr-2 mb-1 shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
              {item}
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'duration',
      title: 'DURATION',
      icon: Clock,
      color: 'text-blue-600 bg-blue-50 border-blue-200',
      content: (
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900 bg-blue-50/80 border border-blue-200 px-3 py-1.5 rounded-xl">
            {data.duration}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Acute onset reported
          </span>
        </div>
      ),
    },
    {
      id: 'symptoms',
      title: 'SYMPTOMS (POSITIVE)',
      icon: Activity,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      content: (
        <div className="flex flex-wrap gap-2">
          {data.symptoms.map((item, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200/90 rounded-lg text-xs font-semibold"
            >
              {item}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'negative-symptoms',
      title: 'NEGATIVE SYMPTOMS (PERTINENT)',
      icon: AlertCircle,
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      content: (
        <div className="flex flex-wrap gap-2">
          {data.negativeSymptoms.map((item, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-purple-50 text-purple-900 border border-purple-200/90 rounded-lg text-xs font-semibold"
            >
              {item}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'vitals',
      title: 'VITALS',
      icon: HeartPulse,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      content: (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">
              Temperature
            </span>
            <span className="text-xs font-extrabold text-slate-900 font-mono">
              {data.vitals.temperature}
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">
              Blood Pressure
            </span>
            <span className="text-xs font-extrabold text-slate-900 font-mono">
              {data.vitals.bp}
            </span>
          </div>

          {data.vitals.pulse && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                Pulse Rate
              </span>
              <span className="text-xs font-extrabold text-slate-900 font-mono">
                {data.vitals.pulse}
              </span>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'medical-history',
      title: 'MEDICAL HISTORY',
      icon: History,
      color: 'text-slate-600 bg-slate-50 border-slate-200',
      content: (
        <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50/80 p-3 rounded-xl border border-slate-200/70">
          {data.medicalHistory}
        </p>
      ),
    },
    {
      id: 'allergies',
      title: 'ALLERGIES',
      icon: ShieldAlert,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
      content: (
        <div className="flex items-center gap-2 bg-rose-50/80 border border-rose-200/80 p-3 rounded-xl text-xs font-bold text-rose-900">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          <span>{data.allergies}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Left Column: AI Status Checklist */}
      <div className="lg:col-span-4 space-y-6">
        <AIProcessingStatus
          currentStep="clinical-extraction"
          completedSteps={completedSteps}
          isProcessing={false}
        />

        {/* Verification Checklist */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Extracted Clinical Entities
          </h4>

          <div className="space-y-2 text-xs font-semibold text-slate-700">
            {[
              'Patient information',
              'Symptoms',
              'Duration',
              'Vitals',
              'Medical history',
              'Allergies',
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100"
              >
                <span>{item}</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  Extracted
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Structured Cards */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70 mb-1">
                <Stethoscope className="w-3 h-3 text-blue-600" />
                Step 4 · Clinical Information Extraction
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Extracting clinical information
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Organizing the conversation into structured clinical data.
              </p>
            </div>

            <button
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <span>Generate SOAP Note</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cards.map((card, idx) => {
              const Icon = card.icon;

              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className={`bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-2xs hover:shadow-xs transition-all ${
                    card.id === 'vitals' ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border ${card.color}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[11px] font-extrabold tracking-wider text-slate-700 uppercase">
                        {card.title}
                      </span>
                    </div>

                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  </div>

                  <div>{card.content}</div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer Action */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Ready to synthesize Subjective, Objective, Assessment & Plan
            </span>

            <button
              id="btn-continue-soap"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <span>Proceed to SOAP Note</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

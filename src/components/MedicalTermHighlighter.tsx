import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  CheckCircle2,
  Tag,
  ArrowRight,
  ShieldCheck,
  Search,
  Activity,
  Layers,
  FileText,
} from 'lucide-react';
import { DialogueLine, MedicalTermItem, StepId } from '../types';
import { AIProcessingStatus } from './AIProcessingStatus';

interface MedicalTermHighlighterProps {
  dialogue: DialogueLine[];
  medicalTerms: MedicalTermItem[];
  completedSteps: StepId[];
  onContinue: () => void;
}

export const MedicalTermHighlighter: React.FC<MedicalTermHighlighterProps> = ({
  dialogue,
  medicalTerms,
  completedSteps,
  onContinue,
}) => {
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Term category badge colors
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Chief Complaint':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Associated Symptom':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Duration':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pertinent Negative':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Vital Sign':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Medication':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const categories = ['All', 'Chief Complaint', 'Associated Symptom', 'Duration', 'Pertinent Negative', 'Vital Sign'];

  const filteredTerms = filterCategory === 'All'
    ? medicalTerms
    : medicalTerms.filter((t) => t.category === filterCategory);

  const chiefComplaints = Array.from(
    new Map<string, MedicalTermItem>(
      medicalTerms
        .filter((term) => term.category === 'Chief Complaint')
        .map((term) => [term.term.toLowerCase(), term])
    ).values()
  );

  const associatedSymptoms = Array.from(
    new Map<string, MedicalTermItem>(
      medicalTerms
        .filter((term) => term.category === 'Associated Symptom')
        .map((term) => [term.term.toLowerCase(), term])
    ).values()
  );

  const durationTerms = Array.from(
    new Map<string, MedicalTermItem>(
      medicalTerms
        .filter((term) => term.category === 'Duration')
        .map((term) => [term.term.toLowerCase(), term])
    ).values()
  );

  const negativeTerms = Array.from(
    new Map<string, MedicalTermItem>(
      medicalTerms
        .filter((term) => term.category === 'Pertinent Negative')
        .map((term) => [term.term.toLowerCase(), term])
    ).values()
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Left Column: AI Processing Status & Detected Medical Terms Insight Panel */}
      <div className="lg:col-span-4 space-y-6">
        <AIProcessingStatus
          currentStep="medical-terms"
          completedSteps={completedSteps}
          isProcessing={false}
        />

        {/* AI Insight Panel */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Tag className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Detected Medical Terms
              </h4>
            </div>
            <span className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full font-bold">
              {medicalTerms.length} Entities
            </span>
          </div>

          {/* Validation Badges */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200/80 px-3 py-1.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>✓ Speech recognized</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200/80 px-3 py-1.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>✓ Medical terms identified & classified</span>
            </div>
          </div>

          {/* Terms List in Panel */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {filteredTerms.map((term) => (
              <motion.div
                key={term.id}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setSelectedTermId(term.id === selectedTermId ? null : term.id)}
                className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedTermId === term.id
                    ? 'border-blue-500 bg-blue-50/90 shadow-xs'
                    : 'border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{term.term}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getCategoryBadgeClass(
                      term.category
                    )}`}
                  >
                    {term.category}
                  </span>
                </div>

                {term.icdCode && (
                  <p className="text-[11px] font-mono text-slate-500 mt-1">
                    {term.icdCode}
                  </p>
                )}

                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-100">
                  <span>Confidence</span>
                  <span className="font-mono text-emerald-600 font-semibold">
                    {Math.round(term.confidence * 100)}%
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Highlighted Medical Transcript Screen */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/70 mb-1">
                <Sparkles className="w-3 h-3 text-purple-600" />
                Step 3 · Medical Terminology Processing
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Understanding medical terminology
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Clinical entity recognition mapping symptoms, temporal markers, and pertinent negatives.
              </p>
            </div>

            <button
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <span>Extract Clinical Data</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  filterCategory === cat
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Medical Highlight Synthesis Overview Box */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-6">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Synthesized Clinical Findings
            </h4>

            {chiefComplaints.length === 0 && associatedSymptoms.length === 0 && durationTerms.length === 0 && negativeTerms.length === 0 ? (
              <p className="text-sm text-slate-500">No clinical terms extracted yet.</p>
            ) : (
              <div className="space-y-2 text-sm text-slate-800 leading-relaxed">
                {chiefComplaints.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-600">Patient reports:</span>
                    {chiefComplaints.slice(0, 3).map((term) => (
                      <span
                        key={term.id}
                        className="px-2.5 py-0.5 rounded-lg bg-red-100/80 text-red-900 border border-red-200 font-semibold text-xs"
                      >
                        [{term.term}]
                      </span>
                    ))}
                    {durationTerms.length > 0 && (
                      <span className="text-slate-600">for</span>
                    )}
                    {durationTerms.slice(0, 2).map((term) => (
                      <span
                        key={term.id}
                        className="px-2.5 py-0.5 rounded-lg bg-blue-100/80 text-blue-900 border border-blue-200 font-semibold text-xs"
                      >
                        [{term.term}]
                      </span>
                    ))}
                  </div>
                )}

                {associatedSymptoms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-600">Associated with:</span>
                    {associatedSymptoms.slice(0, 4).map((term) => (
                      <span
                        key={term.id}
                        className="px-2.5 py-0.5 rounded-lg bg-amber-100/80 text-amber-900 border border-amber-200 font-semibold text-xs"
                      >
                        [{term.term}]
                      </span>
                    ))}
                  </div>
                )}

                {negativeTerms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-600">Pertinent negatives:</span>
                    {negativeTerms.slice(0, 4).map((term) => (
                      <span
                        key={term.id}
                        className="px-2.5 py-0.5 rounded-lg bg-purple-100/80 text-purple-900 border border-purple-200 font-semibold text-xs"
                      >
                        No: [{term.term}]
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Full Dialogue with In-Text Term Badges */}
          <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
            {dialogue.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
                  <span className={item.speaker === 'Doctor' ? 'text-blue-700' : 'text-slate-800'}>
                    {item.speaker}
                  </span>
                  <span className="font-mono text-slate-400 font-normal">{item.timestamp}</span>
                </div>

                <p className="text-sm leading-relaxed text-slate-800">
                  {item.text}
                </p>

                {item.highlightedTerms && item.highlightedTerms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 font-semibold">Extracted:</span>
                    {item.highlightedTerms.map((t, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        <Tag className="w-2.5 h-2.5 text-blue-600" />
                        {t.term}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action footer */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              SNOMED CT & ICD-10 Ontology Mapping Completed
            </span>

            <button
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <span>Continue to Clinical Extraction</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

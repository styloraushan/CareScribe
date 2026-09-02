import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ClipboardList,
  RotateCcw,
  Edit3,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';
import { SoapNoteData, StepId } from '../types';
import { AIProcessingStatus } from './AIProcessingStatus';
import { ApprovalBanner } from './ApprovalBanner';

interface SOAPEditorProps {
  soapData: SoapNoteData;
  onChange: (updated: SoapNoteData) => void;
  onApprove: () => void;
  onRegenerate: () => void;
  completedSteps: StepId[];
}

export const SOAPEditor: React.FC<SOAPEditorProps> = ({
  soapData,
  onChange,
  onApprove,
  onRegenerate,
  completedSteps,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditingAll, setIsEditingAll] = useState(true);

  const handleCopyFullSoap = () => {
    const fullText = `SOAP CLINICAL NOTE\n\nSUBJECTIVE:\n${soapData.subjective}\n\nOBJECTIVE:\n${soapData.objective}\n\nASSESSMENT:\n${soapData.assessment}\n\nPLAN:\n${soapData.plan}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Left Column: AI Processing Status & Quick Actions */}
      <div className="lg:col-span-4 space-y-6">
        <AIProcessingStatus
          currentStep="soap"
          completedSteps={completedSteps}
          isProcessing={false}
        />

        {/* SOAP Overview Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              SOAP Documentation Status
            </span>
            {soapData.isApproved ? (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Approved
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Awaiting Doctor Sign-off
              </span>
            )}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            The clinical reasoning model has structured the consultation into standard EHR SOAP note sections. Edit any field directly before approving.
          </p>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={handleCopyFullSoap}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy SOAP to Clipboard'}</span>
            </button>

            <button
              onClick={onRegenerate}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerate SOAP Note</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Editable SOAP Form */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70 mb-1">
                <ClipboardList className="w-3 h-3 text-blue-600" />
                Step 5 · Clinical Documentation
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                SOAP note generated
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Review the AI-generated clinical documentation.
              </p>
            </div>

            {/* Top action button */}
            <div className="flex items-center gap-2">
              <button
                id="btn-approve-soap-top"
                onClick={onApprove}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve SOAP</span>
              </button>
            </div>
          </div>

          {/* Important Notice Box */}
          <div className="mb-6">
            <ApprovalBanner
              title="Important Notice"
              message="AI-generated draft. Please review all information before approving."
              isApproved={soapData.isApproved}
              clinicianName={soapData.clinicianName}
              approvedAt={soapData.approvedAt}
              onApprove={!soapData.isApproved ? onApprove : undefined}
              approveLabel="Approve SOAP"
            />
          </div>

          {/* SOAP Sections */}
          <div className="space-y-5">
            {/* SUBJECTIVE */}
            <div className="border border-slate-200/90 rounded-2xl p-4.5 bg-slate-50/40 focus-within:border-blue-500 focus-within:bg-blue-50/20 transition-all">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="soap-subjective"
                  className="text-xs font-extrabold tracking-wider text-slate-900 uppercase flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  SUBJECTIVE
                </label>
                <span className="text-[11px] font-medium text-slate-400">Editable</span>
              </div>
              <textarea
                id="soap-subjective"
                rows={3}
                value={soapData.subjective}
                onChange={(e) => onChange({ ...soapData, subjective: e.target.value })}
                className="w-full text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                placeholder="Patient reports symptoms, duration, and complaints..."
              />
            </div>

            {/* OBJECTIVE */}
            <div className="border border-slate-200/90 rounded-2xl p-4.5 bg-slate-50/40 focus-within:border-blue-500 focus-within:bg-blue-50/20 transition-all">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="soap-objective"
                  className="text-xs font-extrabold tracking-wider text-slate-900 uppercase flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  OBJECTIVE
                </label>
                <span className="text-[11px] font-medium text-slate-400">Editable</span>
              </div>
              <textarea
                id="soap-objective"
                rows={3}
                value={soapData.objective}
                onChange={(e) => onChange({ ...soapData, objective: e.target.value })}
                className="w-full text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                placeholder="Physical examination findings, measured vitals, diagnostics..."
              />
            </div>

            {/* ASSESSMENT */}
            <div className="border border-slate-200/90 rounded-2xl p-4.5 bg-slate-50/40 focus-within:border-blue-500 focus-within:bg-blue-50/20 transition-all">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="soap-assessment"
                  className="text-xs font-extrabold tracking-wider text-slate-900 uppercase flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                  ASSESSMENT
                </label>
                <span className="text-[11px] font-medium text-slate-400">Editable</span>
              </div>
              <textarea
                id="soap-assessment"
                rows={2}
                value={soapData.assessment}
                onChange={(e) => onChange({ ...soapData, assessment: e.target.value })}
                className="w-full text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                placeholder="Primary clinical impression and differential diagnoses..."
              />
            </div>

            {/* PLAN */}
            <div className="border border-slate-200/90 rounded-2xl p-4.5 bg-slate-50/40 focus-within:border-blue-500 focus-within:bg-blue-50/20 transition-all">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="soap-plan"
                  className="text-xs font-extrabold tracking-wider text-slate-900 uppercase flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  PLAN
                </label>
                <span className="text-[11px] font-medium text-slate-400">Editable</span>
              </div>
              <textarea
                id="soap-plan"
                rows={4}
                value={soapData.plan}
                onChange={(e) => onChange({ ...soapData, plan: e.target.value })}
                className="w-full text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                placeholder="Therapeutic plan, investigations, medications, follow-up..."
              />
            </div>
          </div>

          {/* Action Buttons Bar */}
          <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                id="btn-regenerate-soap"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>

              <button
                id="btn-edit-note"
                onClick={() => {
                  document.getElementById('soap-subjective')?.focus();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Note</span>
              </button>
            </div>

            <button
              id="btn-approve-soap-bottom"
              onClick={onApprove}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <FileCheck className="w-4 h-4" />
              <span>Approve SOAP & Extract Prescription</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

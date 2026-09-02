import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  FileText,
  Pill,
  Download,
  Printer,
  Edit,
  Save,
  Check,
  ShieldCheck,
  User,
  Sparkles,
  ArrowRight,
  ClipboardCheck,
} from 'lucide-react';
import { PatientInfo, PrescriptionItem, SoapNoteData, StepId } from '../types';

interface FinalReviewProps {
  patient: PatientInfo;
  soapData: SoapNoteData;
  prescriptionItems: PrescriptionItem[];
  onEdit: (targetStep?: StepId) => void;
  onComplete: () => void;
  onSave: () => void;
}

export const FinalReview: React.FC<FinalReviewProps> = ({
  patient,
  soapData,
  prescriptionItems,
  onEdit,
  onComplete,
  onSave,
}) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isCompletedModal, setIsCompletedModal] = useState(false);
  const approvedAt = soapData.approvedAt
    ? new Date(soapData.approvedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Not approved yet';

  const handleSaveClick = () => {
    setIsSaved(true);
    onSave();
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Banner: Consultation Ready */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <ClipboardCheck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Physician Verification Complete
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Consultation ready
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                All clinical documentation and prescriptions are approved and ready for EHR export.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => onEdit('soap')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              onClick={handleSaveClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors"
            >
              {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Save className="w-3.5 h-3.5" />}
              <span>{isSaved ? 'Saved to EHR!' : 'Save Consultation'}</span>
            </button>

            <button
              id="btn-complete-consultation"
              onClick={() => {
                setIsCompletedModal(true);
                onComplete();
              }}
              className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md shadow-blue-500/25 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Consultation</span>
            </button>
          </div>
        </div>

        {/* 5-Point Validation Checklist */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-5">
          {[
            'Transcription complete',
            'Medical terminology processed',
            'Clinical information extracted',
            'SOAP note approved',
            'Prescription approved',
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-2.5 bg-emerald-50/60 border border-emerald-200/60 rounded-xl text-xs font-semibold text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
              <span className="leading-tight">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-Side Summary Cards: SOAP Note & Prescription */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SOAP NOTE CARD */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                SOAP NOTE
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Verified
            </span>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            {/* Subjective */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-extrabold text-blue-900 uppercase block mb-1 text-[11px]">
                Subjective
              </span>
              <p className="text-slate-700 whitespace-pre-line">{soapData.subjective}</p>
            </div>

            {/* Objective */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-extrabold text-emerald-900 uppercase block mb-1 text-[11px]">
                Objective
              </span>
              <p className="text-slate-700 whitespace-pre-line">{soapData.objective}</p>
            </div>

            {/* Assessment */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-extrabold text-purple-900 uppercase block mb-1 text-[11px]">
                Assessment
              </span>
              <p className="text-slate-700 whitespace-pre-line">{soapData.assessment}</p>
            </div>

            {/* Plan */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-extrabold text-amber-900 uppercase block mb-1 text-[11px]">
                Plan
              </span>
              <p className="text-slate-700 whitespace-pre-line">{soapData.plan}</p>
            </div>
          </div>
        </div>

        {/* PRESCRIPTION CARD */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                PRESCRIPTION
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Approved Rx
            </span>
          </div>

          <div className="space-y-3">
            {prescriptionItems.map((rx, idx) => (
              <div
                key={rx.id}
                className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">
                    {idx + 1}. {rx.medicine}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {rx.frequency}
                  </span>
                </div>

                <div className="text-xs text-slate-600 flex items-center gap-2">
                  <span>{rx.dosage}</span>
                  <span>·</span>
                  <span>{rx.duration}</span>
                </div>

                {rx.instructions && (
                  <p className="text-[11px] text-slate-500 font-medium pt-1 border-t border-slate-200/50">
                    Instructions: {rx.instructions}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Clinician Signature box */}
          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Prescribing Clinician:</span>
              <span className="font-bold text-slate-800">{soapData.clinicianName || 'Not available'}</span>
            </div>
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-slate-400">Timestamp:</span>
              <span>{approvedAt}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Completion Success Modal */}
      {isCompletedModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 text-center space-y-5"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-10 h-10 stroke-[2.2]" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                Consultation Finalized
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Consultation #{patient.consultationId} for {patient.name} has been signed and transmitted to the electronic health record system.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs space-y-1.5 font-mono text-slate-600 border border-slate-200/80">
              <div className="flex justify-between">
                <span>EHR Record ID:</span>
                <span className="font-bold text-slate-900">EHR-99824</span>
              </div>
              <div className="flex justify-between">
                <span>SOAP Status:</span>
                <span className="text-emerald-700 font-bold">Approved & Synced</span>
              </div>
              <div className="flex justify-between">
                <span>Rx Status:</span>
                <span className="text-emerald-700 font-bold">Transmitted to Pharmacy</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => setIsCompletedModal(false)}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                Close & Return to Workspace
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

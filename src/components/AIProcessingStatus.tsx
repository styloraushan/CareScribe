import React from 'react';
import { CheckCircle2, Circle, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { StepId } from '../types';

export interface AIProcessItem {
  id: StepId | 'audio-received';
  label: string;
  detail?: string;
}

const AI_PIPELINE_ITEMS: AIProcessItem[] = [
  { id: 'audio-received', label: 'Audio received', detail: '16kHz PCM audio stream parsed' },
  { id: 'transcription', label: 'Speech-to-text', detail: 'Acoustic modeling & speaker diarization' },
  { id: 'medical-terms', label: 'Medical terminology processing', detail: 'ICD-10 & SNOMED CT clinical entity extraction' },
  { id: 'clinical-extraction', label: 'Clinical information extraction', detail: 'Structuring symptoms, vitals & history' },
  { id: 'soap', label: 'SOAP generation', detail: 'Synthesizing Subjective, Objective, Assessment, Plan' },
  { id: 'prescription', label: 'Prescription extraction', detail: 'Validating dosage, frequency & route' },
];

interface AIProcessingStatusProps {
  currentStep: StepId;
  completedSteps: StepId[];
  isProcessing?: boolean;
  compact?: boolean;
}

export const AIProcessingStatus: React.FC<AIProcessingStatusProps> = ({
  currentStep,
  completedSteps,
  isProcessing = true,
  compact = false,
}) => {
  const getStatus = (item: AIProcessItem): 'completed' | 'active' | 'pending' => {
    if (item.id === 'audio-received') {
      return 'completed';
    }
    if (completedSteps.includes(item.id as StepId)) {
      return 'completed';
    }
    if (currentStep === item.id) {
      return isProcessing ? 'active' : 'completed';
    }
    // Check if item comes before currentStep
    const stepOrder: (StepId | 'audio-received')[] = [
      'audio-received',
      'transcription',
      'medical-terms',
      'clinical-extraction',
      'soap',
      'prescription',
      'final-review',
    ];
    const currentIndex = stepOrder.indexOf(currentStep);
    const itemIndex = stepOrder.indexOf(item.id);

    if (itemIndex < currentIndex) {
      return 'completed';
    }
    return 'pending';
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-wider uppercase text-slate-800">
              AI Processing Pipeline
            </h4>
            <p className="text-[11px] text-slate-400">Clinical LLM Inference Engine</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
          Live Stream
        </span>
      </div>

      <div className="space-y-3">
        {AI_PIPELINE_ITEMS.map((item) => {
          const status = getStatus(item);

          return (
            <div
              key={item.id}
              className={`flex items-start gap-3 p-2 rounded-xl transition-all duration-200 ${
                status === 'active'
                  ? 'bg-blue-50/70 border border-blue-200/80 text-blue-950'
                  : status === 'completed'
                  ? 'text-slate-800'
                  : 'text-slate-400 opacity-60'
              }`}
            >
              {/* Icon Status */}
              <div className="shrink-0 mt-0.5">
                {status === 'completed' && (
                  <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                )}

                {status === 'active' && (
                  <div className="relative flex items-center justify-center w-4 h-4 text-blue-600">
                    <span className="w-3 h-3 rounded-full bg-blue-600 animate-ping absolute opacity-75"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 relative"></span>
                  </div>
                )}

                {status === 'pending' && (
                  <Circle className="w-4 h-4 text-slate-300 stroke-[1.5]" />
                )}
              </div>

              {/* Label & Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p
                    className={`text-xs font-semibold leading-tight ${
                      status === 'active'
                        ? 'text-blue-900 font-bold'
                        : status === 'completed'
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.label}
                  </p>

                  {status === 'active' && (
                    <span className="text-[10px] font-mono text-blue-600 font-semibold uppercase tracking-wider animate-pulse">
                      Processing...
                    </span>
                  )}
                  {status === 'completed' && (
                    <span className="text-[10px] font-mono text-emerald-600 font-semibold">
                      Done
                    </span>
                  )}
                </div>

                {!compact && (
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {item.detail}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>HIPAA Compliant · Zero PHI Retention</span>
      </div>
    </div>
  );
};

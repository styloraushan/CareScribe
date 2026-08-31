import React from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  Activity,
  FileText,
  Sparkles,
  Stethoscope,
  ClipboardList,
  Pill,
  ArrowDown,
  CheckCircle2,
} from 'lucide-react';
import { StepId } from '../types';

interface ProcessingAnimationProps {
  currentStep: StepId;
  completedSteps: StepId[];
}

interface NodeDef {
  id: StepId;
  label: string;
  subLabel: string;
  icon: React.ElementType;
}

const NODES: NodeDef[] = [
  { id: 'audio', label: 'Audio', subLabel: 'Raw Sound Waves', icon: Mic },
  { id: 'transcription', label: 'Speech-to-Text', subLabel: 'Dialogue Diarization', icon: FileText },
  { id: 'medical-terms', label: 'Medical AI', subLabel: 'Terminology Extraction', icon: Sparkles },
  { id: 'clinical-extraction', label: 'Clinical Data', subLabel: 'Structured Entities', icon: Stethoscope },
  { id: 'soap', label: 'SOAP Note', subLabel: 'Synthesized Summary', icon: ClipboardList },
  { id: 'prescription', label: 'Prescription', subLabel: 'Rx Formulations', icon: Pill },
];

export const ProcessingAnimation: React.FC<ProcessingAnimationProps> = ({
  currentStep,
  completedSteps,
}) => {
  const currentIndex = NODES.findIndex((n) => n.id === currentStep);

  return (
    <div className="bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-slate-800 relative overflow-hidden">
      {/* Background visual grid effects */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-blue-400 font-semibold">
            TRANSFORMATION PIPELINE
          </span>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            Audio to Clinical Formulation
          </h3>
        </div>
        <div className="flex items-center gap-1.5 bg-blue-950/80 border border-blue-800/80 px-2.5 py-1 rounded-full text-[11px] text-blue-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
          <span>Stage {Math.min(currentIndex + 1, NODES.length)} / {NODES.length}</span>
        </div>
      </div>

      {/* Pipeline Flow (Vertical on mobile, interconnected stream) */}
      <div className="relative z-10 space-y-3">
        {NODES.map((node, index) => {
          const isCurrent = node.id === currentStep;
          const isCompleted = completedSteps.includes(node.id) || index < currentIndex;
          const isPending = index > currentIndex && !isCompleted;
          const Icon = node.icon;

          return (
            <React.Fragment key={node.id}>
              <motion.div
                initial={false}
                animate={{
                  scale: isCurrent ? 1.02 : 1,
                  opacity: isPending ? 0.45 : 1,
                }}
                transition={{ duration: 0.25 }}
                className={`relative flex items-center justify-between p-3 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-blue-600/20 border-blue-500/80 shadow-md shadow-blue-500/20 ring-1 ring-blue-400/50'
                    : isCompleted
                    ? 'bg-slate-800/60 border-emerald-500/40 text-slate-200'
                    : 'bg-slate-900/50 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/40'
                        : isCompleted
                        ? 'bg-emerald-600/80 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold tracking-tight ${
                          isCurrent
                            ? 'text-white'
                            : isCompleted
                            ? 'text-slate-100'
                            : 'text-slate-400'
                        }`}
                      >
                        {node.label}
                      </span>
                      {isCompleted && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                      )}
                    </div>
                    <p
                      className={`text-[11px] font-mono ${
                        isCurrent
                          ? 'text-blue-300'
                          : isCompleted
                          ? 'text-slate-400'
                          : 'text-slate-600'
                      }`}
                    >
                      {node.subLabel}
                    </p>
                  </div>
                </div>

                {/* State Tag */}
                <div>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500 text-white uppercase shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                      ACTIVE
                    </span>
                  )}
                  {isCompleted && (
                    <span className="text-[11px] font-mono text-emerald-400 font-medium">
                      PROCESSED
                    </span>
                  )}
                  {isPending && (
                    <span className="text-[11px] font-mono text-slate-600">
                      WAITING
                    </span>
                  )}
                </div>
              </motion.div>

              {/* Connecting line & arrow */}
              {index < NODES.length - 1 && (
                <div className="flex items-center justify-center my-0.5">
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`w-0.5 h-3 transition-colors ${
                        isCompleted
                          ? 'bg-emerald-500/80'
                          : isCurrent
                          ? 'bg-blue-500'
                          : 'bg-slate-800'
                      }`}
                    ></div>
                    <ArrowDown
                      className={`w-3.5 h-3.5 -my-0.5 transition-colors ${
                        isCompleted
                          ? 'text-emerald-500'
                          : isCurrent
                          ? 'text-blue-400 animate-bounce'
                          : 'text-slate-700'
                      }`}
                    />
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Safety Notice Footer */}
      <div className="mt-5 pt-3.5 border-t border-slate-800 text-[11px] text-slate-400 text-center font-sans">
        Human-in-the-loop: Every extraction requires physician verification.
      </div>
    </div>
  );
};

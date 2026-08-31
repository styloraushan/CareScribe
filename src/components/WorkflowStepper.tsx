import React from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  FileText,
  Sparkles,
  Stethoscope,
  ClipboardList,
  Pill,
  Check,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { StepId } from '../types';

export interface StepDefinition {
  id: StepId;
  stepNumber: string;
  name: string;
  shortLabel: string;
  icon: React.ElementType;
}

export const WORKFLOW_STEPS: StepDefinition[] = [
  {
    id: 'audio',
    stepNumber: '01',
    name: 'Audio Recording',
    shortLabel: 'Audio',
    icon: Mic,
  },
  {
    id: 'transcription',
    stepNumber: '02',
    name: 'Transcription',
    shortLabel: 'Transcription',
    icon: FileText,
  },
  {
    id: 'medical-terms',
    stepNumber: '03',
    name: 'Medical Processing',
    shortLabel: 'Medical Processing',
    icon: Sparkles,
  },
  {
    id: 'clinical-extraction',
    stepNumber: '04',
    name: 'Clinical Extraction',
    shortLabel: 'Clinical Extraction',
    icon: Stethoscope,
  },
  {
    id: 'soap',
    stepNumber: '05',
    name: 'SOAP Generation',
    shortLabel: 'SOAP Note',
    icon: ClipboardList,
  },
  {
    id: 'prescription',
    stepNumber: '06',
    name: 'Prescription Extraction',
    shortLabel: 'Prescription',
    icon: Pill,
  },
  {
    id: 'final-review',
    stepNumber: '07',
    name: 'Doctor Review',
    shortLabel: 'Review & Sign',
    icon: CheckCircle2,
  },
];

interface WorkflowStepperProps {
  currentStep: StepId;
  completedSteps: StepId[];
  onStepClick?: (step: StepId) => void;
}

export const WorkflowStepper: React.FC<WorkflowStepperProps> = ({
  currentStep,
  completedSteps,
  onStepClick,
}) => {
  const currentIndex = WORKFLOW_STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="w-full bg-white border-b border-slate-200/80 px-4 lg:px-8 py-3 overflow-x-auto no-scrollbar shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between min-w-[760px] gap-2">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isCurrent = step.id === currentStep;
          const isCompleted = completedSteps.includes(step.id);
          const isPast = idx < currentIndex;
          const isFuture = idx > currentIndex && !isCompleted;
          const isClickable = isCompleted || isPast;

          const StepIcon = step.icon;

          return (
            <React.Fragment key={step.id}>
              {/* Step Item */}
              <button
                type="button"
                disabled={isFuture}
                onClick={() => isClickable && onStepClick && onStepClick(step.id)}
                className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all duration-200 group ${
                  isCurrent
                    ? 'bg-blue-50/80 border border-blue-200 text-blue-900 shadow-xs'
                    : isCompleted
                    ? 'text-slate-700 hover:bg-slate-100/80 cursor-pointer border border-transparent'
                    : 'text-slate-400 cursor-not-allowed opacity-60 border border-transparent'
                }`}
              >
                {/* Step indicator circle */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30 ring-2 ring-blue-200 ring-offset-1'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <span>{step.stepNumber}</span>
                  )}
                </div>

                {/* Step text */}
                <div className="flex flex-col">
                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider leading-none ${
                      isCurrent
                        ? 'text-blue-600'
                        : isCompleted
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                    }`}
                  >
                    Step {step.stepNumber}
                  </span>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap mt-0.5 ${
                      isCurrent
                        ? 'text-slate-900'
                        : isCompleted
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.shortLabel}
                  </span>
                </div>

                {/* Active bottom glow bar */}
                {isCurrent && (
                  <motion.div
                    layoutId="activeStepGlow"
                    className="absolute -bottom-3 left-2 right-2 h-0.5 bg-blue-600 rounded-full"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </button>

              {/* Arrow divider (if not last) */}
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="shrink-0 text-slate-300">
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

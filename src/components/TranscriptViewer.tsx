import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  User,
  Stethoscope,
  Sparkles,
  Volume2,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { DialogueLine, StepId } from '../types';
import { AIProcessingStatus } from './AIProcessingStatus';

interface TranscriptViewerProps {
  dialogue: DialogueLine[];
  completedSteps: StepId[];
  onContinue: () => void;
  isAutoAdvancing?: boolean;
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({
  dialogue,
  completedSteps,
  onContinue,
  isAutoAdvancing = true,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(1);
  const [isDoneTranscribing, setIsDoneTranscribing] = useState<boolean>(false);

  // Progressive typing / streaming transcript line by line
  useEffect(() => {
    if (visibleCount < dialogue.length) {
      const timer = setTimeout(() => {
        setVisibleCount((prev) => prev + 1);
      }, 700);
      return () => clearTimeout(timer);
    } else {
      setIsDoneTranscribing(true);
    }
  }, [visibleCount, dialogue.length]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Left Column: AI Processing Status & Waveform to Text Visual */}
      <div className="lg:col-span-4 space-y-6">
        <AIProcessingStatus
          currentStep="transcription"
          completedSteps={completedSteps}
          isProcessing={!isDoneTranscribing}
        />

        {/* Audio to Text conversion indicator card */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-mono font-semibold text-slate-300">
                Acoustic Stream
              </span>
            </div>
            <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30">
              Whisper V3 Fine-Tuned
            </span>
          </div>

          {/* Animated transforming wave to text dots */}
          <div className="flex items-center justify-center gap-1.5 py-3">
            {[40, 75, 20, 90, 60, 30, 85, 45, 100, 70, 35, 80].map((h, i) => (
              <div
                key={i}
                className="w-1 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full animate-wave-bar"
                style={{
                  height: `${Math.max(8, h * 0.45)}px`,
                  animationDelay: `${i * 0.08}s`,
                }}
              />
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Diarization Accuracy</span>
            <span className="font-mono text-emerald-400 font-semibold">99.4%</span>
          </div>
        </div>
      </div>

      {/* Right Column: Live Transcript Dialogue Screen */}
      <div className="lg:col-span-8 space-y-4">
        {/* Card Container */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70 mb-1">
                <FileText className="w-3 h-3 text-blue-600" />
                Step 2 · Speech-to-Text
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Transcribing consultation
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Converting speech into text...
              </p>
            </div>

            {/* Live Streaming Indicator */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {!isDoneTranscribing ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                  Transcribing Stream...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Transcription Complete
                </span>
              )}
            </div>
          </div>

          {/* Transcript Dialogue Stream */}
          <div className="space-y-4 min-h-[340px] max-h-[460px] overflow-y-auto pr-2">
            {dialogue.slice(0, visibleCount).map((item, idx) => {
              const isDoctor = item.speaker === 'Doctor';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3.5 p-4 rounded-2xl transition-all ${
                    isDoctor
                      ? 'bg-blue-50/70 border border-blue-100/90 text-blue-950 ml-0 mr-4 sm:mr-8'
                      : 'bg-slate-50 border border-slate-200/80 text-slate-900 mr-0 ml-4 sm:ml-8'
                  }`}
                >
                  {/* Speaker Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                      isDoctor
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {isDoctor ? (
                      <Stethoscope className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>

                  {/* Dialogue Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold tracking-tight">
                        {item.speaker}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.timestamp}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-800 font-normal">
                      "{item.text}"
                    </p>
                  </div>
                </motion.div>
              );
            })}

            {!isDoneTranscribing && (
              <div className="flex items-center gap-2 p-3 text-xs text-blue-600 bg-blue-50/40 rounded-xl animate-pulse">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                <span>Synthesizing acoustic frames into clinical dialogue tokens...</span>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {Math.min(visibleCount, dialogue.length)}
              </span>{' '}
              of {dialogue.length} dialogue turns processed
            </div>

            <button
              id="btn-continue-medical-terms"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <span>Process Medical Terminology</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

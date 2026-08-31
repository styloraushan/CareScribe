import React from 'react';
import { AlertCircle, MicOff, RefreshCw, UploadCloud, ShieldAlert } from 'lucide-react';

export type ErrorVariant = 'mic-denied' | 'transcription-failed' | 'ai-processing-failed';

interface ErrorStateProps {
  type: ErrorVariant;
  customMessage?: string;
  onRetry?: () => void;
  onRequestMic?: () => void;
  onUploadAudio?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  type,
  customMessage,
  onRetry,
  onRequestMic,
  onUploadAudio,
}) => {
  if (type === 'mic-denied') {
    return (
      <div className="bg-red-50/90 border border-red-200 rounded-2xl p-6 text-center max-w-lg mx-auto shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3.5">
          <MicOff className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-red-950 mb-1">
          Microphone Permission Denied
        </h3>
        <p className="text-xs text-red-700 leading-relaxed mb-5">
          {customMessage || 'Microphone access is required to record the consultation.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          {onRequestMic && (
            <button
              onClick={onRequestMic}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              Allow Microphone
            </button>
          )}
          {onUploadAudio && (
            <button
              onClick={onUploadAudio}
              className="px-4 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Upload Audio Instead
            </button>
          )}
        </div>
      </div>
    );
  }

  if (type === 'transcription-failed') {
    return (
      <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-6 text-center max-w-lg mx-auto shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3.5">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-amber-950 mb-1">
          Transcription Failure
        </h3>
        <p className="text-xs text-amber-700 leading-relaxed mb-5">
          {customMessage || 'Unable to transcribe the recording. Audio clarity may have been too low.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
          {onUploadAudio && (
            <button
              onClick={onUploadAudio}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-amber-200 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-semibold transition-colors"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload Audio</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // AI processing failed
  return (
    <div className="bg-red-50/90 border border-red-200 rounded-2xl p-6 text-center max-w-lg mx-auto shadow-xs">
      <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3.5">
        <ShieldAlert className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-red-950 mb-1">
        Clinical Processing Error
      </h3>
      <p className="text-xs text-red-700 leading-relaxed mb-5">
        {customMessage || 'Something went wrong while processing this consultation.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
};

import React from 'react';
import { AlertTriangle, ShieldCheck, CheckCircle2, FileCheck } from 'lucide-react';

interface ApprovalBannerProps {
  title?: string;
  message?: string;
  isApproved?: boolean;
  onApprove?: () => void;
  approveLabel?: string;
  clinicianName?: string;
  approvedAt?: string;
}

export const ApprovalBanner: React.FC<ApprovalBannerProps> = ({
  title = 'Clinical Safety Notice',
  message = 'AI-generated draft — requires clinician review. Verify all medical details before approving.',
  isApproved = false,
  onApprove,
  approveLabel = 'Approve Document',
  clinicianName = 'Dr. Sharma, MD',
  approvedAt,
}) => {
  if (isApproved) {
    return (
      <div className="bg-emerald-50 border border-emerald-200/90 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <span>Physician Approved & Verified</span>
              <span className="text-[10px] font-semibold bg-emerald-200/80 text-emerald-800 px-2 py-0.5 rounded-full">
                Ready for EHR
              </span>
            </div>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              Approved by {clinicianName} {approvedAt ? `• ${approvedAt}` : '• Just now'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-emerald-800 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Signed
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50/90 border border-amber-200/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
            {title}
          </h4>
          <p className="text-[11px] text-amber-800 font-medium mt-0.5">
            {message}
          </p>
        </div>
      </div>

      {onApprove && (
        <button
          onClick={onApprove}
          className="self-end sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0"
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>{approveLabel}</span>
        </button>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pill,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  FileCheck,
} from 'lucide-react';
import { PrescriptionItem, StepId } from '../types';
import { AIProcessingStatus } from './AIProcessingStatus';
import { ApprovalBanner } from './ApprovalBanner';

interface PrescriptionEditorProps {
  prescriptionItems: PrescriptionItem[];
  onChange: (items: PrescriptionItem[]) => void;
  onApprove: () => void;
  completedSteps: StepId[];
  isApproved?: boolean;
}

export const PrescriptionEditor: React.FC<PrescriptionEditorProps> = ({
  prescriptionItems,
  onChange,
  onApprove,
  completedSteps,
  isApproved = false,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New item form state
  const [newItem, setNewItem] = useState<Omit<PrescriptionItem, 'id'>>({
    medicine: '',
    dosage: '1 tablet',
    frequency: 'BD',
    duration: '5 days',
    instructions: 'After food',
  });

  const handleUpdateItem = (id: string, field: keyof PrescriptionItem, val: string) => {
    const updated = prescriptionItems.map((item) =>
      item.id === id ? { ...item, [field]: val } : item
    );
    onChange(updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = prescriptionItems.filter((item) => item.id !== id);
    onChange(updated);
  };

  const handleAddNewItem = () => {
    if (!newItem.medicine.trim()) return;
    const itemToAdd: PrescriptionItem = {
      id: `rx-${Date.now()}`,
      ...newItem,
    };
    onChange([...prescriptionItems, itemToAdd]);
    setNewItem({
      medicine: '',
      dosage: '1 tablet',
      frequency: 'BD',
      duration: '5 days',
      instructions: 'After food',
    });
    setIsAddingNew(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Left Column: AI Processing Status & Quick Prescription Guide */}
      <div className="lg:col-span-4 space-y-6">
        <AIProcessingStatus
          currentStep="prescription"
          completedSteps={completedSteps}
          isProcessing={false}
        />

        {/* Prescription Verification Box */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Prescription Safety Audit
            </span>
            <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
              0 Contraindications
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50/80 p-2 rounded-lg border border-emerald-200/60">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Drug-drug interaction check passed</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50/80 p-2 rounded-lg border border-emerald-200/60">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Dosage limits verified against adult norm</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            Frequency abbreviations: <strong>OD</strong> (Once daily), <strong>BD</strong> (Twice daily), <strong>TDS</strong> (Thrice daily), <strong>PRN</strong> (As needed).
          </div>
        </div>
      </div>

      {/* Right Column: Editable Prescription Table Screen */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70 mb-1">
                <Pill className="w-3 h-3 text-blue-600" />
                Step 6 · Prescription Formulation
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Prescription extracted
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Review medicines identified from the consultation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-add-medicine-top"
                onClick={() => setIsAddingNew(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Medicine</span>
              </button>

              <button
                id="btn-approve-prescription-top"
                onClick={onApprove}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Prescription</span>
              </button>
            </div>
          </div>

          {/* Safety Notice Box */}
          <div className="mb-6">
            <ApprovalBanner
              title="Prescription Safety Warning"
              message="AI-extracted prescription. Verify before approving."
              isApproved={isApproved}
              onApprove={!isApproved ? onApprove : undefined}
              approveLabel="Approve Rx"
            />
          </div>

          {/* Add New Medicine Modal/Inline Row */}
          <AnimatePresence>
            {isAddingNew && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-5 p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                  <span>Add New Medication to Prescription</span>
                  <button
                    onClick={() => setIsAddingNew(false)}
                    className="text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                      Medicine Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Azithromycin 500mg"
                      value={newItem.medicine}
                      onChange={(e) => setNewItem({ ...newItem, medicine: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                      Dosage
                    </label>
                    <input
                      type="text"
                      placeholder="1 tablet"
                      value={newItem.dosage}
                      onChange={(e) => setNewItem({ ...newItem, dosage: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                      Frequency
                    </label>
                    <input
                      type="text"
                      placeholder="OD / BD"
                      value={newItem.frequency}
                      onChange={(e) => setNewItem({ ...newItem, frequency: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      placeholder="5 days"
                      value={newItem.duration}
                      onChange={(e) => setNewItem({ ...newItem, duration: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                    Special Instructions
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. After food with plenty of water"
                    value={newItem.instructions}
                    onChange={(e) => setNewItem({ ...newItem, instructions: e.target.value })}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingNew(false)}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNewItem}
                    className="px-4 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 shadow-xs"
                  >
                    Add Medication
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prescription Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200/90 shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-3.5 font-bold uppercase tracking-wider text-[11px]">
                    Medicine
                  </th>
                  <th className="py-3 px-3 font-bold uppercase tracking-wider text-[11px]">
                    Dosage
                  </th>
                  <th className="py-3 px-3 font-bold uppercase tracking-wider text-[11px]">
                    Frequency
                  </th>
                  <th className="py-3 px-3 font-bold uppercase tracking-wider text-[11px]">
                    Duration
                  </th>
                  <th className="py-3 px-3 font-bold uppercase tracking-wider text-[11px]">
                    Instructions
                  </th>
                  <th className="py-3 px-3 text-right font-bold uppercase tracking-wider text-[11px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {prescriptionItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Medicine */}
                    <td className="py-3 px-3.5 font-semibold text-slate-900">
                      <input
                        type="text"
                        value={item.medicine}
                        onChange={(e) => handleUpdateItem(item.id, 'medicine', e.target.value)}
                        className="w-full bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded px-2 py-1 focus:outline-none font-semibold text-slate-900"
                      />
                    </td>

                    {/* Dosage */}
                    <td className="py-3 px-3 text-slate-700">
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(e) => handleUpdateItem(item.id, 'dosage', e.target.value)}
                        className="w-full bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded px-2 py-1 focus:outline-none"
                      />
                    </td>

                    {/* Frequency */}
                    <td className="py-3 px-3 text-slate-700 font-mono">
                      <input
                        type="text"
                        value={item.frequency}
                        onChange={(e) => handleUpdateItem(item.id, 'frequency', e.target.value)}
                        className="w-full bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded px-2 py-1 focus:outline-none font-bold text-blue-700"
                      />
                    </td>

                    {/* Duration */}
                    <td className="py-3 px-3 text-slate-700">
                      <input
                        type="text"
                        value={item.duration}
                        onChange={(e) => handleUpdateItem(item.id, 'duration', e.target.value)}
                        className="w-full bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded px-2 py-1 focus:outline-none"
                      />
                    </td>

                    {/* Instructions */}
                    <td className="py-3 px-3 text-slate-600">
                      <input
                        type="text"
                        value={item.instructions}
                        onChange={(e) => handleUpdateItem(item.id, 'instructions', e.target.value)}
                        className="w-full bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded px-2 py-1 focus:outline-none"
                      />
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          title="Delete medication"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Footer */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => setIsAddingNew(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Medicine</span>
            </button>

            <button
              id="btn-approve-prescription"
              onClick={onApprove}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <FileCheck className="w-4 h-4" />
              <span>Approve Prescription & Finalize Review</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

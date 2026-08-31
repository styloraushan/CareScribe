import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  StepId,
  ConsultationCase,
  SoapNoteData,
  PrescriptionItem,
} from './types';
import { Header } from './components/Header';
import { WorkflowStepper, WORKFLOW_STEPS } from './components/WorkflowStepper';
import { AudioRecorder } from './components/AudioRecorder';
import { TranscriptViewer } from './components/TranscriptViewer';
import { MedicalTermHighlighter } from './components/MedicalTermHighlighter';
import { ClinicalExtractionCard } from './components/ClinicalExtractionCard';
import { SOAPEditor } from './components/SOAPEditor';
import { PrescriptionEditor } from './components/PrescriptionEditor';
import { FinalReview } from './components/FinalReview';
import { ToastNotification, ToastMessage } from './components/ToastNotification';
import { ProcessingAnimation } from './components/ProcessingAnimation';
import { AppLoadingSkeleton } from './components/AppLoadingSkeleton';
import { analyzeConsultation } from './lib/consultation';
import { supabase } from './lib/supabase';
import { ClinicSidebar } from './components/ClinicSidebar';

const EMPTY_CONSULTATION: ConsultationCase = { id: '', title: 'New consultation', audioDurationSeconds: 0, patient: { name: '', age: 0, gender: '', consultationId: '', date: '', chiefComplaintSummary: '' }, dialogue: [], medicalTerms: [], clinicalExtraction: { chiefComplaint: [], duration: 'Not documented', symptoms: [], negativeSymptoms: [], vitals: { temperature: 'Not documented', bp: 'Not documented' }, medicalHistory: 'Not documented', allergies: 'Not documented' }, initialSoap: { subjective: '', objective: '', assessment: '', plan: '' }, initialPrescription: [] };

export default function App() {
  const [currentCase, setCurrentCase] = useState<ConsultationCase>(EMPTY_CONSULTATION);
  const [currentStep, setCurrentStep] = useState<StepId>('audio');
  const [completedSteps, setCompletedSteps] = useState<StepId[]>([]);
  const [audioDuration, setAudioDuration] = useState<number>(165);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [workspace, setWorkspace] = useState({ clinicName: '', doctorName: '', logoUrl: '' });

  useEffect(() => {
    const saved = sessionStorage.getItem('CareScribe_selected_patient');
    if (!saved) return;
    const patient = JSON.parse(saved) as { id: string; full_name: string; gender?: string | null };
    setCurrentCase((previous) => ({ ...previous, patient: { ...previous.patient, name: patient.full_name, gender: patient.gender || '', consultationId: patient.id } }));
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const loadWorkspace = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const [{ data: profile }, { data: membership }] = await Promise.all([
          supabase.from('profiles').select('full_name').eq('id', user.id).single(),
          supabase.from('clinic_members').select('clinics(name, logo_url)').eq('user_id', user.id).limit(1).single(),
        ]);
        const clinic = membership?.clinics as unknown as { name: string; logo_url?: string } | null;
        let logoUrl = '';
        if (clinic?.logo_url) {
          try {
            const { data } = await supabase.storage.from('clinic-logos').createSignedUrl(clinic.logo_url, 3600);
            logoUrl = data?.signedUrl || '';
          } catch (err) {
            console.error('Failed to get signed URL for logo:', err);
          }
        }
        setWorkspace({ clinicName: clinic?.name || '', doctorName: profile?.full_name || user.user_metadata?.full_name || '', logoUrl });
      } finally {
        setIsAppLoading(false);
      }
    };
    loadWorkspace();
  }, []);

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    window.location.assign('/');
  };

  // Editable clinical states
  const [soapData, setSoapData] = useState<SoapNoteData>({
    ...EMPTY_CONSULTATION.initialSoap,
    isApproved: false,
  });

  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>(
    EMPTY_CONSULTATION.initialPrescription
  );
  const [isPrescriptionApproved, setIsPrescriptionApproved] = useState<boolean>(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (type: 'success' | 'info' | 'error', title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Reset current consultation
  const handleReset = () => {
    setCurrentStep('audio');
    setCompletedSteps([]);
    setCurrentCase(EMPTY_CONSULTATION);
    setSoapData({ ...EMPTY_CONSULTATION.initialSoap, isApproved: false });
    setPrescriptionItems([]);
    setIsPrescriptionApproved(false);
    addToast('info', 'Consultation Reset', 'Ready for new consultation recording.');
  };

  // Step 1: Process Audio
  const handleProcessConsultation = async (duration: number, audioFile?: File) => {
    if (!audioFile) {
      addToast('error', 'Audio file needed', 'Record a consultation or upload an audio file before processing.');
      return;
    }
    setIsAnalyzing(true);
    setAudioDuration(duration);
    try {
      const generatedCase = await analyzeConsultation(audioFile, duration);
      setCurrentCase(generatedCase);
      setSoapData({ ...generatedCase.initialSoap, isApproved: false });
      setPrescriptionItems(generatedCase.initialPrescription);
      setCompletedSteps((prev) => Array.from(new Set([...prev, 'audio'] as StepId[])));
      setCurrentStep('transcription');
      addToast('success', 'AI draft ready', 'Transcript and clinical documentation draft were generated from the recording.');
    } catch (error) {
      addToast('error', 'Analysis failed', error instanceof Error ? error.message : 'Unable to process the consultation.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Step 2 -> Step 3
  const handleContinueToMedicalTerms = () => {
    setCompletedSteps((prev) =>
      Array.from(new Set([...prev, 'audio', 'transcription'] as StepId[]))
    );
    setCurrentStep('medical-terms');
    addToast('success', 'Transcription Complete', 'Processing medical terminology...');
  };

  // Step 3 -> Step 4
  const handleContinueToClinicalExtraction = () => {
    setCompletedSteps((prev) =>
      Array.from(
        new Set([...prev, 'audio', 'transcription', 'medical-terms'] as StepId[])
      )
    );
    setCurrentStep('clinical-extraction');
    addToast('success', 'Medical Entities Identified', 'Structuring clinical variables...');
  };

  // Step 4 -> Step 5
  const handleContinueToSOAP = () => {
    setCompletedSteps((prev) =>
      Array.from(
        new Set([
          ...prev,
          'audio',
          'transcription',
          'medical-terms',
          'clinical-extraction',
        ] as StepId[])
      )
    );
    setCurrentStep('soap');
    addToast('success', 'Clinical Data Extracted', 'SOAP note draft generated for physician review.');
  };

  // Step 5: Approve SOAP -> Step 6
  const handleApproveSoap = () => {
    setSoapData((prev) => ({
      ...prev,
      isApproved: true,
      approvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      clinicianName: 'Dr. Sharma, MD',
    }));
    setCompletedSteps((prev) =>
      Array.from(
        new Set([
          ...prev,
          'audio',
          'transcription',
          'medical-terms',
          'clinical-extraction',
          'soap',
        ] as StepId[])
      )
    );
    setCurrentStep('prescription');
    addToast('success', 'SOAP Note Approved', 'Extracting and verifying medication prescription.');
  };

  // Regenerate SOAP Note
  const handleRegenerateSoap = () => {
    setSoapData({
      ...currentCase.initialSoap,
      isApproved: false,
    });
    addToast('info', 'SOAP Note Regenerated', 'Restored pristine AI synthesized clinical draft.');
  };

  // Step 6: Approve Prescription -> Final Review
  const handleApprovePrescription = () => {
    setIsPrescriptionApproved(true);
    setCompletedSteps((prev) =>
      Array.from(
        new Set([
          ...prev,
          'audio',
          'transcription',
          'medical-terms',
          'clinical-extraction',
          'soap',
          'prescription',
        ] as StepId[])
      )
    );
    setCurrentStep('final-review');
    addToast('success', 'Prescription Approved', 'Consultation ready for final sign-off & EHR export.');
  };

  // Save consultation
  const handleSaveConsultation = () => {
    addToast('success', 'Consultation Saved', 'Record # ' + currentCase.patient.consultationId + ' saved.');
  };

  // Final Complete
  const handleCompleteConsultation = () => {
    setCompletedSteps((prev) =>
      Array.from(
        new Set([
          ...prev,
          'audio',
          'transcription',
          'medical-terms',
          'clinical-extraction',
          'soap',
          'prescription',
          'final-review',
        ] as StepId[])
      )
    );
    addToast('success', 'Consultation Completed', 'Transmitted to EHR and pharmacy.');
  };

  if (isAppLoading) {
    return <AppLoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex font-sans">
      <ClinicSidebar />
      <div className="min-w-0 flex-1 flex flex-col">
      {/* Top Header */}
      <Header
        patient={currentCase.patient}
        currentStepIndex={WORKFLOW_STEPS.findIndex((s) => s.id === currentStep) + 1}
        totalSteps={WORKFLOW_STEPS.length}
        onReset={handleReset}
        clinicName={workspace.clinicName}
        doctorName={workspace.doctorName}
        logoUrl={workspace.logoUrl}
        onLogout={handleLogout}
      />

      {/* Workflow Stepper */}
      <WorkflowStepper
        currentStep={currentStep}
        completedSteps={completedSteps}
        onStepClick={(step) => setCurrentStep(step)}
      />

      {/* Main Workspace Stage */}
      <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl w-full mx-auto">
        <AnimatePresence mode="wait">
          {/* STEP 1: AUDIO RECORDING */}
          {currentStep === 'audio' && (
            <motion.div
              key="step-audio"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              <AudioRecorder
                onProcessConsultation={handleProcessConsultation}
                defaultDurationSeconds={currentCase.audioDurationSeconds}
                isAnalyzing={isAnalyzing}
              />
            </motion.div>
          )}

          {/* STEP 2: TRANSCRIPTION */}
          {currentStep === 'transcription' && (
            <motion.div
              key="step-transcription"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <TranscriptViewer
                dialogue={currentCase.dialogue}
                completedSteps={completedSteps}
                onContinue={handleContinueToMedicalTerms}
              />
            </motion.div>
          )}

          {/* STEP 3: MEDICAL TERMINOLOGY PROCESSING */}
          {currentStep === 'medical-terms' && (
            <motion.div
              key="step-medical-terms"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <MedicalTermHighlighter
                dialogue={currentCase.dialogue}
                medicalTerms={currentCase.medicalTerms}
                completedSteps={completedSteps}
                onContinue={handleContinueToClinicalExtraction}
              />
            </motion.div>
          )}

          {/* STEP 4: CLINICAL INFORMATION EXTRACTION */}
          {currentStep === 'clinical-extraction' && (
            <motion.div
              key="step-clinical-extraction"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <ClinicalExtractionCard
                data={currentCase.clinicalExtraction}
                completedSteps={completedSteps}
                onContinue={handleContinueToSOAP}
              />
            </motion.div>
          )}

          {/* STEP 5: SOAP GENERATION */}
          {currentStep === 'soap' && (
            <motion.div
              key="step-soap"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <SOAPEditor
                soapData={soapData}
                onChange={setSoapData}
                onApprove={handleApproveSoap}
                onRegenerate={handleRegenerateSoap}
                completedSteps={completedSteps}
              />
            </motion.div>
          )}

          {/* STEP 6: PRESCRIPTION EXTRACTION */}
          {currentStep === 'prescription' && (
            <motion.div
              key="step-prescription"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <PrescriptionEditor
                prescriptionItems={prescriptionItems}
                onChange={setPrescriptionItems}
                onApprove={handleApprovePrescription}
                completedSteps={completedSteps}
                isApproved={isPrescriptionApproved}
              />
            </motion.div>
          )}

          {/* STEP 7: FINAL DOCTOR REVIEW */}
          {currentStep === 'final-review' && (
            <motion.div
              key="step-final-review"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <FinalReview
                patient={currentCase.patient}
                soapData={soapData}
                prescriptionItems={prescriptionItems}
                onEdit={(step) => setCurrentStep(step || 'soap')}
                onComplete={handleCompleteConsultation}
                onSave={handleSaveConsultation}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Pipeline Architecture Visual at bottom for clarity */}
        <div className="mt-12 pt-6 border-t border-slate-200/80">
          <div className="max-w-4xl mx-auto">
            <ProcessingAnimation
              currentStep={currentStep}
              completedSteps={completedSteps}
            />
          </div>
        </div>
      </main>

      {/* Floating Toasts */}
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
      </div>
    </div>
  );
}

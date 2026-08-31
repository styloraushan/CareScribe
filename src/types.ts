export type StepId =
  | 'audio'
  | 'transcription'
  | 'medical-terms'
  | 'clinical-extraction'
  | 'soap'
  | 'prescription'
  | 'final-review';

export interface PatientInfo {
  name: string;
  age: number;
  gender: string;
  consultationId: string;
  date: string;
  chiefComplaintSummary: string;
}

export interface DialogueLine {
  id: string;
  speaker: 'Doctor' | 'Patient';
  text: string;
  timestamp: string;
  highlightedTerms?: {
    term: string;
    category: 'symptom' | 'duration' | 'vital' | 'negative' | 'anatomy' | 'medication';
  }[];
}

export interface MedicalTermItem {
  id: string;
  term: string;
  category: 'Chief Complaint' | 'Associated Symptom' | 'Duration' | 'Pertinent Negative' | 'Vital Sign' | 'Medication';
  icdCode?: string;
  confidence: number;
  context: string;
}

export interface VitalsData {
  temperature: string;
  bp: string;
  pulse?: string;
  spo2?: string;
  respiratoryRate?: string;
}

export interface ClinicalExtractionData {
  chiefComplaint: string[];
  duration: string;
  symptoms: string[];
  negativeSymptoms: string[];
  vitals: VitalsData;
  medicalHistory: string;
  allergies: string;
}

export interface SoapNoteData {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  isApproved: boolean;
  approvedAt?: string;
  clinicianName?: string;
}

export interface PrescriptionItem {
  id: string;
  medicine: string;
  dosage: string;
  frequency: string; // e.g. "BD", "OD", "TDS"
  duration: string; // e.g. "5 days"
  instructions: string; // e.g. "After food"
}

export interface ConsultationCase {
  id: string;
  title: string;
  patient: PatientInfo;
  dialogue: DialogueLine[];
  medicalTerms: MedicalTermItem[];
  clinicalExtraction: ClinicalExtractionData;
  initialSoap: Omit<SoapNoteData, 'isApproved'>;
  initialPrescription: PrescriptionItem[];
  audioDurationSeconds: number;
}

export interface ProcessingStepStatus {
  id: StepId;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

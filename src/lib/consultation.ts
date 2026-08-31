import type { ConsultationCase, DialogueLine, MedicalTermItem, PrescriptionItem } from '../types';

type AIResponse = Omit<ConsultationCase, 'id' | 'audioDurationSeconds' | 'initialSoap' | 'initialPrescription' | 'patient'> & {
  patient: { name?: string; age?: number; gender?: string; chiefComplaintSummary?: string };
  soap: ConsultationCase['initialSoap'];
  prescriptions: Omit<PrescriptionItem, 'id'>[];
};

export async function analyzeConsultation(audio: File, duration: number): Promise<ConsultationCase> {
  const audioBase64 = await fileToBase64(audio);
  const response = await fetch('/api/consultations/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audioBase64, mimeType: audio.type || 'audio/webm' }) });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Analysis failed.');
  const data = body as AIResponse;
  const consultationId = `CONS-${Date.now().toString().slice(-6)}`;
  return {
    id: consultationId, title: data.title || 'Consultation draft', audioDurationSeconds: duration,
    patient: { name: data.patient?.name || 'Unknown patient', age: Number(data.patient?.age) || 0, gender: data.patient?.gender || 'Unknown', consultationId, date: new Date().toLocaleDateString(), chiefComplaintSummary: data.patient?.chiefComplaintSummary || 'To be reviewed' },
    dialogue: (data.dialogue || []).map((item: DialogueLine, index: number) => ({ ...item, id: `d${index + 1}`, speaker: item.speaker === 'Doctor' ? 'Doctor' : 'Patient' })),
    medicalTerms: (data.medicalTerms || []).map((item: MedicalTermItem, index: number) => ({ ...item, id: `term${index + 1}`, confidence: Number(item.confidence) || 0 })),
    clinicalExtraction: data.clinicalExtraction,
    initialSoap: data.soap,
    initialPrescription: (data.prescriptions || []).map((item, index) => ({ ...item, id: `rx${index + 1}` })),
  };
}
function fileToBase64(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = reject; reader.readAsDataURL(file); }); }

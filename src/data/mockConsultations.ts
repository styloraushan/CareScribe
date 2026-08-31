import { ConsultationCase } from '../types';

export const DEFAULT_CONSULTATION: ConsultationCase = {
  id: 'CONS-10245',
  title: 'Acute Viral Syndrome Evaluation',
  patient: {
    name: 'Rahul Kumar',
    age: 34,
    gender: 'Male',
    consultationId: 'CONS-10245',
    date: '30 Aug 2026',
    chiefComplaintSummary: 'Fever and headache for 2 days',
  },
  audioDurationSeconds: 165, // 02:45
  dialogue: [
    {
      id: 'd1',
      speaker: 'Doctor',
      text: 'Good morning Rahul. What brings you in today?',
      timestamp: '00:04',
    },
    {
      id: 'd2',
      speaker: 'Patient',
      text: 'Good morning doctor. I have had fever and headache for the last two days.',
      timestamp: '00:12',
      highlightedTerms: [
        { term: 'fever', category: 'symptom' },
        { term: 'headache', category: 'symptom' },
        { term: 'two days', category: 'duration' },
      ],
    },
    {
      id: 'd3',
      speaker: 'Doctor',
      text: 'I see. How high has the fever been, and are you experiencing any cough, cold, sore throat, or body pain?',
      timestamp: '00:26',
    },
    {
      id: 'd4',
      speaker: 'Patient',
      text: 'I checked this morning and the thermometer showed 101.2°F. I have some generalized body ache and mild fatigue, but no cough and no sore throat.',
      timestamp: '00:44',
      highlightedTerms: [
        { term: '101.2°F', category: 'vital' },
        { term: 'body ache', category: 'symptom' },
        { term: 'fatigue', category: 'symptom' },
        { term: 'no cough', category: 'negative' },
        { term: 'no sore throat', category: 'negative' },
      ],
    },
    {
      id: 'd5',
      speaker: 'Doctor',
      text: 'Understood. Let me check your vitals. Blood pressure is 120/80 mmHg, pulse is 82, chest is clear on auscultation. Do you have any known medical history, diabetes, hypertension, or drug allergies?',
      timestamp: '01:08',
      highlightedTerms: [
        { term: '120/80 mmHg', category: 'vital' },
        { term: 'chest is clear', category: 'vital' },
      ],
    },
    {
      id: 'd6',
      speaker: 'Patient',
      text: 'No prior medical conditions and no known drug allergies.',
      timestamp: '01:25',
      highlightedTerms: [
        { term: 'No prior medical conditions', category: 'negative' },
        { term: 'no known drug allergies', category: 'negative' },
      ],
    },
    {
      id: 'd7',
      speaker: 'Doctor',
      text: 'This is consistent with an acute viral fever. I am prescribing Dolo 650 for the fever and body ache twice a day after meals, and Pan-D capsule once a day before breakfast for stomach protection. Please maintain adequate hydration and return if fever persists beyond 3 days.',
      timestamp: '01:54',
      highlightedTerms: [
        { term: 'viral fever', category: 'symptom' },
        { term: 'Dolo 650', category: 'medication' },
        { term: 'Pan-D', category: 'medication' },
      ],
    },
    {
      id: 'd8',
      speaker: 'Patient',
      text: 'Thank you doctor. I will take plenty of rest and fluids.',
      timestamp: '02:18',
    },
  ],
  medicalTerms: [
    {
      id: 'mt1',
      term: 'Fever',
      category: 'Chief Complaint',
      icdCode: 'R50.9 (Pyrexia, unspecified)',
      confidence: 0.99,
      context: 'Reported for 2 days, peak 101.2°F',
    },
    {
      id: 'mt2',
      term: 'Headache',
      category: 'Chief Complaint',
      icdCode: 'R51.9 (Headache, unspecified)',
      confidence: 0.98,
      context: 'Holocranial tension associated with febrile episode',
    },
    {
      id: 'mt3',
      term: '2 Days',
      category: 'Duration',
      confidence: 0.99,
      context: 'Onset 48 hours prior to clinical presentation',
    },
    {
      id: 'mt4',
      term: 'Body Ache (Myalgia)',
      category: 'Associated Symptom',
      icdCode: 'M79.1 (Myalgia)',
      confidence: 0.96,
      context: 'Generalized musculoskeletal discomfort',
    },
    {
      id: 'mt5',
      term: 'No Cough (Negative)',
      category: 'Pertinent Negative',
      icdCode: 'Negated symptom',
      confidence: 0.97,
      context: 'Absence of lower respiratory symptoms confirmed',
    },
    {
      id: 'mt6',
      term: 'Temperature: 101.2°F',
      category: 'Vital Sign',
      confidence: 0.98,
      context: 'Febrile range recorded on home digital device',
    },
    {
      id: 'mt7',
      term: 'BP: 120/80 mmHg',
      category: 'Vital Sign',
      confidence: 0.99,
      context: 'Normotensive clinical measurement',
    },
  ],
  clinicalExtraction: {
    chiefComplaint: ['Fever', 'Headache'],
    duration: '2 days',
    symptoms: ['Body ache', 'Headache', 'Mild fatigue'],
    negativeSymptoms: ['No cough', 'No sore throat', 'No shortness of breath'],
    vitals: {
      temperature: '101.2°F',
      bp: '120/80 mmHg',
      pulse: '82 bpm',
      spo2: '99% on room air',
      respiratoryRate: '16 breaths/min',
    },
    medicalHistory: 'No significant history mentioned. Non-smoker.',
    allergies: 'None mentioned (NKDA - No Known Drug Allergies)',
  },
  initialSoap: {
    subjective: `Patient reports fever for 2 days associated with headache and body ache. No cough reported. No sore throat or gastrointestinal upset noted. Patient denies chills or recent travel history.`,
    objective: `Temperature: 101.2°F
Blood Pressure: 120/80 mmHg
Pulse Rate: 82 bpm, regular
SpO2: 99% on room air
Physical Examination: Patient appears mildly fatigued but alert and oriented. Pharynx non-congested. Bilateral lung fields clear to auscultation without wheeze or crackles. Abdomen soft, non-tender.`,
    assessment: `Likely viral fever (ICD-10: B34.9). Differential includes uncomplicated acute viral upper respiratory infection. Normotensive, stable oxygen saturation.`,
    plan: `1. Symptomatic treatment: Antipyretic and analgesic therapy for fever and body ache.
2. Gastro-protective agent prescribed.
3. Adequate oral hydration (2.5-3L water/electrolytes daily) and strict bed rest.
4. Red flag warning: Immediate review if persistent high-grade fever >102°F beyond 48 hours, rash, breathlessness, or persistent vomiting.
5. Routine follow-up in 3-5 days if symptoms do not resolve.`,
  },
  initialPrescription: [
    {
      id: 'rx-1',
      medicine: 'Dolo 650 (Paracetamol 650mg)',
      dosage: '1 tablet',
      frequency: 'BD (Twice daily)',
      duration: '5 days',
      instructions: 'After food',
    },
    {
      id: 'rx-2',
      medicine: 'Pan-D (Pantoprazole 40mg + Domperidone 30mg)',
      dosage: '1 capsule',
      frequency: 'OD (Once daily)',
      duration: '5 days',
      instructions: 'Before food (Empty stomach in the morning)',
    },
    {
      id: 'rx-3',
      medicine: 'Electral ORS Sachet',
      dosage: '1 sachet in 1L water',
      frequency: 'PRN (As needed)',
      duration: '3 days',
      instructions: 'Sip throughout the day for electrolyte replenishment',
    },
  ],
};

export const ALTERNATE_CASE_HYPERTENSION: ConsultationCase = {
  id: 'CONS-10246',
  title: 'Hypertension Follow-Up & Review',
  patient: {
    name: 'Ananya Sharma',
    age: 48,
    gender: 'Female',
    consultationId: 'CONS-10246',
    date: '30 Aug 2026',
    chiefComplaintSummary: 'Routine hypertension follow-up and occasional dizziness',
  },
  audioDurationSeconds: 140,
  dialogue: [
    {
      id: 'hd1',
      speaker: 'Doctor',
      text: 'Good afternoon Ananya. How have you been feeling since starting the medication last month?',
      timestamp: '00:05',
    },
    {
      id: 'hd2',
      speaker: 'Patient',
      text: 'Doctor, I feel generally well, but I noticed mild morning dizziness when getting out of bed over the last week.',
      timestamp: '00:15',
      highlightedTerms: [
        { term: 'morning dizziness', category: 'symptom' },
        { term: 'last week', category: 'duration' },
      ],
    },
    {
      id: 'hd3',
      speaker: 'Doctor',
      text: 'Let us check your sitting and standing blood pressure. Sitting BP is 132/84 mmHg, standing is 126/80 mmHg. Have you had any chest pain or palpitations?',
      timestamp: '00:38',
      highlightedTerms: [
        { term: '132/84 mmHg', category: 'vital' },
        { term: '126/80 mmHg', category: 'vital' },
        { term: 'no chest pain', category: 'negative' },
      ],
    },
    {
      id: 'hd4',
      speaker: 'Patient',
      text: 'No chest pain, no palpitations, no shortness of breath.',
      timestamp: '00:52',
      highlightedTerms: [
        { term: 'no chest pain', category: 'negative' },
        { term: 'no shortness of breath', category: 'negative' },
      ],
    },
    {
      id: 'hd5',
      speaker: 'Doctor',
      text: 'Great. Your blood pressure control is much better. We will continue Telmisartan 40mg once daily in the morning after breakfast and continue low sodium diet.',
      timestamp: '01:15',
      highlightedTerms: [
        { term: 'Telmisartan 40mg', category: 'medication' },
      ],
    },
  ],
  medicalTerms: [
    {
      id: 'hmt1',
      term: 'Mild Postural Dizziness',
      category: 'Associated Symptom',
      icdCode: 'R42 (Dizziness and giddiness)',
      confidence: 0.97,
      context: 'Occasional morning orthostatic sensation',
    },
    {
      id: 'hmt2',
      term: 'Controlled Hypertension',
      category: 'Chief Complaint',
      icdCode: 'I10 (Essential primary hypertension)',
      confidence: 0.99,
      context: 'Follow-up on 1-month treatment protocol',
    },
    {
      id: 'hmt3',
      term: 'No Chest Pain (Negative)',
      category: 'Pertinent Negative',
      confidence: 0.99,
      context: 'Denies ischemic cardiac symptoms',
    },
    {
      id: 'hmt4',
      term: 'BP: 132/84 mmHg',
      category: 'Vital Sign',
      confidence: 0.99,
      context: 'Sitting resting reading',
    },
  ],
  clinicalExtraction: {
    chiefComplaint: ['Routine Hypertension Review', 'Mild Morning Dizziness'],
    duration: '1 week (dizziness)',
    symptoms: ['Mild morning lightheadedness on sudden standing'],
    negativeSymptoms: ['No chest pain', 'No shortness of breath', 'No palpitations', 'No syncope'],
    vitals: {
      temperature: '98.4°F',
      bp: '132/84 mmHg',
      pulse: '74 bpm',
      spo2: '99%',
      respiratoryRate: '14 breaths/min',
    },
    medicalHistory: 'Primary Essential Hypertension (diagnosed 2024)',
    allergies: 'None reported (NKDA)',
  },
  initialSoap: {
    subjective: `48-year-old female with known history of essential hypertension presenting for 1-month review. Reports good adherence to medications with mild morning lightheadedness on sudden postural transition. Denies chest discomfort, dyspnea, or palpitation.`,
    objective: `Vitals: Sitting BP 132/84 mmHg, Standing BP 126/80 mmHg. Heart Rate: 74 bpm regular. Heart sounds S1, S2 present, no murmurs. Peripheral pulses palpable and symmetrical. No pedal edema.`,
    assessment: `Essential hypertension, well-controlled (ICD-10 I10). Mild orthostatic sensation without significant drop in blood pressure.`,
    plan: `1. Continue Telmisartan 40mg OD in morning.
2. Counsel patient on gradual postural changes upon waking.
3. Maintain dietary sodium restriction (<2g/day) and regular aerobic exercise.
4. Follow-up clinic review in 3 months with repeat serum electrolytes and creatinine.`,
  },
  initialPrescription: [
    {
      id: 'rx-h1',
      medicine: 'Telmisartan 40mg (Telma 40)',
      dosage: '1 tablet',
      frequency: 'OD (Once daily)',
      duration: '30 days',
      instructions: 'After breakfast in the morning',
    },
    {
      id: 'rx-h2',
      medicine: 'Vitamin D3 60,000 IU',
      dosage: '1 capsule',
      frequency: 'QW (Once weekly)',
      duration: '8 weeks',
      instructions: 'After meal with milk',
    },
  ],
};

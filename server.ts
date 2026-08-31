import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
app.use(express.json({ limit: '25mb' }));

app.post('/api/consultations/analyze', async (req, res) => {
  const { audioBase64, mimeType } = req.body ?? {};
  if (!audioBase64 || !mimeType) return res.status(400).json({ error: 'Audio is required.' });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [{ parts: [
        { inlineData: { data: audioBase64, mimeType } },
        { text: `Transcribe this doctor-patient consultation and produce a clinical documentation DRAFT. Never invent facts. Return only valid JSON with this exact shape:
{"title":"string","patient":{"name":"Unknown if absent","age":0,"gender":"Unknown","chiefComplaintSummary":"string"},"dialogue":[{"speaker":"Doctor or Patient","text":"string","timestamp":"MM:SS"}],"medicalTerms":[{"term":"string","category":"Chief Complaint|Associated Symptom|Duration|Pertinent Negative|Vital Sign|Medication","confidence":0.0,"context":"string"}],"clinicalExtraction":{"chiefComplaint":["string"],"duration":"string","symptoms":["string"],"negativeSymptoms":["string"],"vitals":{"temperature":"Not documented","bp":"Not documented","pulse":"","spo2":"","respiratoryRate":""},"medicalHistory":"Not documented","allergies":"Not documented"},"soap":{"subjective":"string","objective":"string","assessment":"Draft, clinician review required","plan":"string"},"prescriptions":[{"medicine":"string","dosage":"string","frequency":"string","duration":"string","instructions":"string"}]}. Do not infer medications or diagnoses that are not explicitly spoken.` }
      ] }],
      config: { responseMimeType: 'application/json', temperature: 0.1 },
    });
    const text = response.text;
    if (!text) throw new Error('The AI returned no documentation.');
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('Consultation analysis failed:', error);
    res.status(502).json({ error: error instanceof Error ? error.message : 'Unable to analyze this consultation.' });
  }
});

const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
app.use(vite.middlewares);
app.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('CareScribe running on http://localhost:3000'));

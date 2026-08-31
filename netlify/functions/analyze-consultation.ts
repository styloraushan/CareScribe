import { GoogleGenAI } from '@google/genai';

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const { audioBase64, mimeType } = await req.json();

    if (!audioBase64 || !mimeType) {
      return new Response(
        JSON.stringify({ error: 'Audio is required.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured on the server.',
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',

      contents: [
        {
          parts: [
            {
              inlineData: {
                data: audioBase64,
                mimeType,
              },
            },
            {
              text: `Transcribe this doctor-patient consultation and produce a clinical documentation DRAFT.

Never invent facts.

Return only valid JSON with this exact shape:

{
  "title": "string",
  "patient": {
    "name": "Unknown if absent",
    "age": 0,
    "gender": "Unknown",
    "chiefComplaintSummary": "string"
  },
  "dialogue": [
    {
      "speaker": "Doctor or Patient",
      "text": "string",
      "timestamp": "MM:SS"
    }
  ],
  "medicalTerms": [
    {
      "term": "string",
      "category": "Chief Complaint|Associated Symptom|Duration|Pertinent Negative|Vital Sign|Medication",
      "confidence": 0.0,
      "context": "string"
    }
  ],
  "clinicalExtraction": {
    "chiefComplaint": ["string"],
    "duration": "string",
    "symptoms": ["string"],
    "negativeSymptoms": ["string"],
    "vitals": {
      "temperature": "Not documented",
      "bp": "Not documented",
      "pulse": "",
      "spo2": "",
      "respiratoryRate": ""
    },
    "medicalHistory": "Not documented",
    "allergies": "Not documented"
  },
  "soap": {
    "subjective": "string",
    "objective": "string",
    "assessment": "Draft, clinician review required",
    "plan": "string"
  },
  "prescriptions": [
    {
      "medicine": "string",
      "dosage": "string",
      "frequency": "string",
      "duration": "string",
      "instructions": "string"
    }
  ]
}

Do not infer medications or diagnoses that are not explicitly spoken.`,
            },
          ],
        },
      ],

      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text;

    if (!text) {
      throw new Error('The AI returned no documentation.');
    }

    const data = JSON.parse(text);

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Consultation analysis failed:', error);

    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to analyze this consultation.',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
};
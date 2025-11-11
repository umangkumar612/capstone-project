import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || process.env.EMERGENT_LLM_KEY });
const model = process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini';

export async function analyzeMedicalImage({ dataUrl, prompt, wantBBoxes = true }) {
  const system = `You are a medical imaging assistant for X-ray/MRI/CT scans. Return structured JSON with findings and optional bounding boxes (normalized 0-1). Include a short safety disclaimer that this is assistive, not diagnostic.`;

  const schema = {
    name: 'medical_vision_result',
    schema: {
      type: 'object',
      properties: {
        findings: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              confidence: { type: 'number' },
              bbox: {
                anyOf: [
                  { type: 'null' },
                  {
                    type: 'object',
                    properties: {
                      x: { type: 'number' }, y: { type: 'number' }, width: { type: 'number' }, height: { type: 'number' }
                    },
                    required: ['x', 'y', 'width', 'height']
                  }
                ]
              }
            },
            required: ['label', 'confidence']
          }
        },
        heatmap: { anyOf: [{ type: 'null' }, { type: 'string' }] },
        disclaimer: { type: 'string' }
      },
      required: ['findings', 'disclaimer']
    }
  };

  const userPrompt = prompt || `Analyze the medical image for potential conditions. If uncertain, state uncertainty. If possible, estimate coarse bounding boxes for notable findings.`;

  const input = [
    {
      role: 'user',
      content: [
        { type: 'text', text: userPrompt },
        { type: 'image_url', image_url: { url: dataUrl, detail: 'auto' } }
      ]
    }
  ];

  const resp = await client.responses.create({
    model,
    input,
    response_format: { type: 'json_schema', json_schema: schema },
    temperature: 0.2,
    max_tokens: 1500
  });

  let parsed;
  try {
    // responses API: prefer output_parsed when available
    parsed = resp.output_parsed ?? JSON.parse(resp.output_text ?? '{}');
  } catch (e) {
    parsed = { findings: [], disclaimer: 'Unable to parse structured output' };
  }

  return parsed;
}

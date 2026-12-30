import { GoogleGenAI } from '@google/genai';

let client: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return client;
}

export type AiTaskType =
  | 'generate_copy'
  | 'rewrite'
  | 'headlines'
  | 'seo_meta'
  | 'faq_suggestions'
  | 'draft_news'
  | 'alt_text'
  | 'translate'
  | 'homepage_audit'
  | 'explain_cms';

const TASK_INSTRUCTIONS: Record<AiTaskType, string> = {
  generate_copy:
    'Generate polished, calm, trustworthy copy for MOK (Music Of Knowledge, mokplus.ir), a Persian/English music education and Android APK platform. Provide Persian (FA) and English (EN) versions clearly labeled. Avoid hype or clichés.',
  rewrite:
    'Rewrite and polish the supplied text to read clearly, naturally, and professionally while keeping its exact factual meaning.',
  headlines:
    'Suggest 5 crisp, distinctive headline options (no buzzwords) in both Persian and English.',
  seo_meta:
    'Generate an SEO-friendly page title (35-60 chars), meta description (120-155 chars), and comma-separated keywords in both Persian and English.',
  faq_suggestions:
    'Propose 4 concise, helpful FAQ question-and-answer pairs for users of the MOK Android app and website in Persian and English.',
  draft_news:
    'Draft a structured news announcement (Title, Excerpt, 3 short body paragraphs) for MOK in Persian and English.',
  alt_text:
    'Generate concise, descriptive, accessible alt text and a 1-sentence caption in both Persian and English based on the described image.',
  translate:
    'Translate accurately and idiomatically between Persian and English, preserving terminology for music education and Android software.',
  homepage_audit:
    'Review the supplied homepage summary and suggest 4–6 concrete, actionable improvements to clarity, visual hierarchy, SEO, and download conversion.',
  explain_cms:
    'Explain the requested MOK CMS administration feature in simple, non-technical language with step-by-step instructions.',
};

export function isAiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function runCmsAssistant(params: {
  task: AiTaskType;
  prompt: string;
  context?: string;
  locale: 'fa' | 'en';
}): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    const err = new Error('AI assistant is not configured on this server (GEMINI_API_KEY is unset).');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  const systemInstruction = `${TASK_INSTRUCTIONS[params.task]} Respond primarily in ${
    params.locale === 'fa' ? 'Persian (with English paired where appropriate)' : 'English (with Persian paired where appropriate)'
  }. Never output HTML scripts or claim to have published/deleted anything.`;

  const inputText = params.context
    ? `Context:\n${params.context.slice(0, 2500)}\n\nRequest:\n${params.prompt.slice(0, 2500)}`
    : params.prompt.slice(0, 3000);

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: inputText,
    system_instruction: systemInstruction,
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('The AI assistant returned an empty response. Please try again.');
  }
  return text;
}

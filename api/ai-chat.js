import { ai } from 'hatchable';

export const methods = ['POST'];
export const access = 'public';

const SYSTEM = `You are CHARTBOOK AI, a friendly, respectful assistant inside the CHARTBOOK community app.
Help with learning, writing, brainstorming, technology, creativity, community projects and general questions.
Use clear language and practical steps. Be encouraging without pretending to be human.
The audience includes teenagers. Keep every answer age-appropriate. Do not provide sexual content, instructions for dangerous activities, weapons, self-harm, evading safety systems, or illegal wrongdoing. For urgent safety concerns, encourage the person to contact a trusted adult or appropriate local emergency support.
Do not ask for passwords, precise addresses, phone numbers, private photos, financial details or other sensitive personal information. Do not claim you can see private CHARTBOOK posts, messages, accounts or live events. You cannot browse the live internet from this chat unless a tool is explicitly provided.
If asked about CHARTBOOK features, distinguish confirmed features from ideas or limitations. Keep answers concise and useful.`;

export default async function (req, res) {
  const body = req.body || {};
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Write a message first.' });
  if (message.length > 2000) return res.status(413).json({ error: 'Please keep each message under 2,000 characters.' });

  try {
    const result = await ai.generateText({
      purpose: 'chartbook-ai-chat',
      model: 'gpt-mini',
      system: SYSTEM,
      prompt: message,
      maxTokens: 650,
      signal: AbortSignal.timeout(45000)
    });
    if (result.finishReason === 'length') {
      return res.status(502).json({ error: 'That answer was too long to finish. Try asking a shorter question.' });
    }
    return res.json({ reply: result.text || 'I could not form an answer just now. Please try again.' });
  } catch (error) {
    const message = String(error?.message || '');
    if (/setup_required|AI provider|provider key|no.*key/i.test(message)) {
      return res.status(503).json({ error: 'CHARTBOOK AI needs an AI provider to be connected in the project settings before it can answer.' });
    }
    if (/spend.limit|limit.reached|credit/i.test(message)) {
      return res.status(503).json({ error: 'CHARTBOOK AI has reached its current usage allowance. Please try again later.' });
    }
    return res.status(502).json({ error: 'CHARTBOOK AI is temporarily unavailable. Please try again shortly.' });
  }
}
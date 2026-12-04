function isGoogleKey(key) {
  if (!key) return false;
  return key.startsWith('AIza') || (key.length > 30 && key.indexOf(':') === -1);
}

export function createGeminiClient(apiKey) {
  if (!isGoogleKey(apiKey)) return null;

  const base = 'https://generativelanguage.googleapis.com/v1beta2/models';

  async function create(params) {
    const {
      model = process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      messages = [],
      temperature = 0.4,
      max_tokens = 512,
    } = params;

    const url = `${base}/${encodeURIComponent(model)}:generateMessage?key=${encodeURIComponent(apiKey)}`;

    const body = {
      messages: messages.map((message) => ({
        author: message.role === 'system' ? 'system' : 'user',
        content: [{ type: 'text', text: message.content }],
      })),
      temperature,
      maxOutputTokens: Math.min(max_tokens, 2048),
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const txt = await res.text();
      const err = new Error(`Gemini API error: ${res.status} ${res.statusText} - ${txt}`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    const candidate = (data.candidates && data.candidates[0]) || {};
    const content =
      candidate.content?.[0]?.text ||
      data.output?.[0]?.content?.[0]?.text ||
      data.text ||
      '';

    return {
      choices: [
        {
          message: { content },
        },
      ],
      model,
      usage: { total_tokens: data.requestedOutputTokens || 0 },
    };
  }

  return {
    chat: {
      completions: { create },
    },
  };
}

export default createGeminiClient;

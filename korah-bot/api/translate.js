const TRANSLATE_URL = 'https://translate.googleapis.com/translate_a/single';

async function translateText(text) {
  if (!text) return text;
  const url = new URL(TRANSLATE_URL);
  url.searchParams.set('client', 'gtx');
  url.searchParams.set('sl', 'auto');
  url.searchParams.set('tl', 'es');
  url.searchParams.set('dt', 't');
  url.searchParams.set('q', text);
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Translation provider returned HTTP ${response.status}`);
  const data = await response.json();
  const translated = Array.isArray(data?.[0]) ? data[0].map(part => typeof part?.[0] === 'string' ? part[0] : '').join('') : '';
  if (!translated) throw new Error('Translation provider returned no text');
  return translated;
}

async function translateShape(value, budget) {
  if (typeof value === 'string') {
    if (++budget.count > 24 || value.length > 5000) throw new Error('Question text exceeds translation limits');
    return translateText(value);
  }
  if (Array.isArray(value)) return Promise.all(value.map(item => translateShape(item, budget)));
  if (value && typeof value === 'object') {
    const protectedFields = new Set(['id', 'key', 'answer', 'identifier', 'url', 'href', 'src']);
    const entries = await Promise.all(Object.entries(value).map(async ([key, item]) => [key, protectedFields.has(key.toLowerCase()) ? item : await translateShape(item, budget)]));
    return Object.fromEntries(entries);
  }
  return value;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const parts = req.body?.parts;
  if (!parts || typeof parts !== 'object' || Array.isArray(parts)) return res.status(400).json({ error: 'Question parts are required' });
  try {
    return res.status(200).json(await translateShape(parts, { count: 0 }));
  } catch (error) {
    console.error('[question translation]', error);
    return res.status(502).json({ error: 'Question translation failed' });
  }
}

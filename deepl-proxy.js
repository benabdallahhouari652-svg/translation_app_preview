/**
 * Cloudflare Worker — طبقة وسيطة آمنة بين تطبيق «دي زاد» و DeepL API
 *
 * لماذا؟ DeepL لا يدعم النداء المباشر من المتصفح (لا CORS)، وأي مفتاح
 * يوضع في كود الواجهة يُسرق فورًا لأن المستودع عام. هذا الـ Worker يحمل
 * المفتاح كـ Secret على الخادم.
 *
 * النشر (لوحة Cloudflare — مجانًا):
 *   1) Workers & Pages → Create Worker → الصق هذا الملف
 *   2) Settings → Variables and Secrets:
 *        - DEEPL_AUTH_KEY  (Secret)   ← مفتاح DeepL الخاص بك
 *        - DEEPL_API_URL   (Variable، اختياري) ← الافتراضي https://api-free.deepl.com
 *          للحساب المدفوع استخدم https://api.deepl.com
 *        - ALLOWED_ORIGIN  (Variable، اختياري) ← مثل https://اسمك.github.io
 *   3) Deploy ثم الصق رابط الـ workers.dev في: التطبيق ← ⚙️ الإعدادات ← DeepL
 *
 * أو عبر Wrangler CLI:
 *   npx wrangler deploy worker/deepl-proxy.js --name deepl-proxy
 *   npx wrangler secret put DEEPL_AUTH_KEY
 */

const LANG_MAP = { EN: 'EN-US', PT: 'PT-PT' }; // DeepL يتطلب متغيرات دقيقة لهذه اللغات

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (!env.DEEPL_AUTH_KEY) return json({ error: 'DEEPL_AUTH_KEY غير مضبوط في أسرار الـ Worker' }, 500);

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: 'JSON غير صالح' }, 400);
    }

    const text = String(payload.text || '');
    let target = String(payload.target_lang || '').toUpperCase();
    let source = String(payload.source_lang || '').toUpperCase();
    if (!text.trim() || !target) return json({ error: 'text و target_lang مطلوبان' }, 400);
    if (text.length > 50000) return json({ error: 'النص طويل جدًا (الحد 50,000 حرف)' }, 413);

    target = LANG_MAP[target] || target;
    source = LANG_MAP[source] || source;

    const apiBase = (env.DEEPL_API_URL || 'https://api-free.deepl.com').replace(/\/+$/, '');
    const form = new URLSearchParams();
    form.set('text', text);
    form.set('target_lang', target);
    if (source) form.set('source_lang', source);

    const res = await fetch(apiBase + '/v2/translate', {
      method: 'POST',
      headers: {
        'Authorization': 'DeepL-Auth-Key ' + env.DEEPL_AUTH_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) return json({ error: (data && data.message) || ('DeepL HTTP ' + res.status) }, res.status);
    const translation = data && data.translations && data.translations[0] && data.translations[0].text;
    return json({ translation: translation || '' });
  },
};

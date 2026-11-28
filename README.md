# الترجمة والتواصل دي زاد 🇩🇿

**المنصة العربية الجزائرية للترجمة الفورية** — صوت المسافر بالخارج، دارجة جزائرية، مذكرات وكتب علوم الرياضة، ومحادثة المدربين واللاعبين.

> **المؤسس والمطور:** بن عبد الله الهواري (Ben Abdallah El-Houari) 🇩🇿
> **الرخصة:** MIT — انظر [LICENSE](LICENSE)

---

## ✨ المميزات

| التبويب | ما يفعله فعليًا |
|---|---|
| ✈️ **صوت المسافر والدارجة** | تكلم أو اكتب بالدارجة الجزائرية/العربية → ترجمة حقيقية (MyMemory API) → نطق آلي بلغة البلد المختار (`speechSynthesis`) |
| 📷 **ماسح الكتب والمذكرات** | OCR حقيقي داخل المتصفح عبر Tesseract.js (عربي + إنجليزي) — التقاط بالكاميرا أو رفع صورة ثم استخراج وترجمة النص |
| 📄 **كتب ومذكرات وتصدير PDF** | ترجمة أكاديمية (عربي ↔ إنجليزي) مع تصدير التقرير الرسمي عبر الطباعة/الحفظ PDF |
| ⚽ **تخاطب المدرب واللاعبين** | أزرار نطق صوتي فوري للتوجيهات الميدانية |
| 🌐 **الترجمة الفورية العامة** | ترجمة حقيقية بين 10 لغات مع تبديل اتجاه الترجمة |

**يعمل كتطبيق PWA:** يمكن تثبيته على الهاتف والكمبيوتر (`manifest.webmanifest` + `sw.js`)، والواجهة الأساسية تعمل دون اتصال (shell التطبيق مخزّن محليًا)، بينما الترجمة وOCR يتطلبان اتصالًا بالإنترنت.

## 🔑 الترجمة الاحترافية (اختياري — عبر ⚙️ الإعدادات)

التطبيق يعمل مباشرة بـ **MyMemory** (مجاني، بدون مفتاح، بحصة يومية محدودة). للحصول على جودة احترافية أضف مفتاحك الخاص من زر **⚙️ الإعدادات** داخل التطبيق — يُحفظ المفتاح في `localStorage` على جهازك فقط، **وليس** في الكود ولا في GitHub.

| المزود | التكلفة | ما تحتاجه |
|---|---|---|
| **Google Cloud Translation** | ~$20 لكل مليون حرف (ائتمان $300 مجاني للحسابات الجديدة) | مفتاح API من Google Cloud Console مع **تقييد HTTP referrer** على نطاق موقعك |
| **LibreTranslate** | مجاني (ذاتي الاستضافة عبر Docker) أو بمفتاح للخادم الرسمي | رابط خادمك + مفتاح إن طُلب |
| **DeepL** | 500 ألف حرف/شهر مجانًا (DeepL API Free) | Cloudflare Worker مجاني يحمل المفتاح — انظر أدناه |

### DeepL عبر Cloudflare Worker (مجاني)

DeepL لا يسمح بالنداء المباشر من المتصفح (لا CORS). المستودع يحتوي الـ Proxy الجاهز: [`worker/deepl-proxy.js`](worker/deepl-proxy.js)

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create Worker** → الصق محتوى الملف → **Deploy**
2. داخل الـ Worker: **Settings → Variables and Secrets**:
   - `DEEPL_AUTH_KEY` ← مفتاح DeepL الخاص بك (اختر **Secret**)
   - `DEEPL_API_URL` ← للحساب المجاني `https://api-free.deepl.com` (افتراضي)، وللمدفوع `https://api.deepl.com`
   - `ALLOWED_ORIGIN` ← اختياري، مثل `https://benabdallahhouari652-svg.github.io`
3. انسخ رابط الـ Worker (`https://...workers.dev`) ← افتح التطبيق ← **⚙️ الإعدادات** ← اختر **DeepL** ← الصق الرابط ← **حفظ**

### خطوات مفتاح Google (باختصار)
1. [console.cloud.google.com](https://console.cloud.google.com) → New Project → تفعيل **Cloud Translation API**
2. **APIs & Services → Credentials → Create API Key**
3. **تقييد مهم:** Edit key → Application restrictions → **HTTP referrers** → أضف `https://benabdallahhouari652-svg.github.io/*`
4. الصق المفتاح في **⚙️ الإعدادات** ← اختر **Google** ← **حفظ**

> ⚠️ المستودع عام: **لا تكتب أي مفتاح داخل `index.html` أو أي ملف يُرفع**. لوحة الإعدادات تتجنَّب ذلك تمامًا.

## 🚀 التشغيل محليًا

التطبيق ** static خالص** — بدون أي خادم خلفي أو بناء (build):

```bash
# أي خادم ملفات ثابتة يكفي، مثل:
python3 -m http.server 8080
# ثم افتح: http://localhost:8080
```

> ملاحظة: الميكروفون (التعرف على الكلام) والكاميرا يتطلبان **HTTPS أو localhost** وصلاحيات المتصفح.

## 🌐 النشر على GitHub Pages

1. ادفع المستودع إلى GitHub
2. من **Settings → Pages**
3. Source: `Deploy from a branch` → Branch: `main` / `(root)` → **Save**
4. الرابط سيكون: `https://<username>.github.io/translation_app_preview/`

## 🧰 البنية التقنية

- **HTML + Tailwind CSS (CDN)** + JavaScript خالص — بدون frameworks
- **محركات ترجمة قابلة للتبديل** عبر ⚙️ الإعدادات: MyMemory (افتراضي) / Google Cloud Translation / LibreTranslate / DeepL (عبر Cloudflare Worker، انظر `worker/deepl-proxy.js`)
- **[Tesseract.js](https://tesseract.projectnaptha.com/)** — OCR داخل المتصفح
- **Web Speech API** — `SpeechRecognition` (الإملاء الصوتي) + `SpeechSynthesis` (النطق)
- **Service Worker** — كاش التطبيق للعمل دون اتصال (`sw.js`، استراتيجية Network-First للصفحة)

## ⚠️ حدود النسخة الحالية

- الترجمة الآلية (MyMemory) مناسبة للاستخدام اليومي، وليست بديلًا عن مترجم محترف في الوثائق القانونية/الطبية
- الميكروفون مدعوم في Chrome/Edge (`SpeechRecognition`)، وقد لا يعمل في Firefox/Safari
- حصة MyMemory المجانية محدودة يوميًا؛ عند تجاوزها ستظهر رسالة خطأ واضحة بدل نتيجة وهمية
- جودة OCR تعتمد على وضوح الصورة ودقتها

## 📌 خارطة الطريق

- [ ] قاموس دارجة جزائرية موسع مع كشف تلقائي للدارجة
- [ ] ترجمة دون اتصال (نماذج MarianMT/OPUS داخل المتصفح)
- [ ] مزامنة المفضلة والتقارير بين الأجهزة
- [ ] دعم لغات إضافية ولهجات عربية

## 🤝 المساهمة

المساهمات مرحب بها — افتح Issue أو Pull Request.

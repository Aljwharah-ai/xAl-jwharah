![شعار الجوهرة: شاهين باللونين الفحمي والعنبري](assets/brand/aj-cover-dark.webp)

<div dir="rtl">

# الجوهرة | Al jwharah (Aj)

الجوهرة مساحة عمل لوكلاء الذكاء الاصطناعي تستضيفها وتضبطها بنفسك. تعطي الوكيل مهمة في الشات، مثل تلخيص روابط محددة في جدول أو مقارنة ملفات، وتتابع تقدّمه ونتيجته في نفس المساحة.

## وش تقدر تسوي بالجوهرة؟

| المهمة | كيف يساعدك الوكيل؟ |
| ---: | ---: |
| البحث والمقارنة | يفتح الروابط اللي تحددها داخل متصفحه، ويجمع المعلومات ويرتّب المصادر. |
| العمل على الملفات | يقرأ الملفات ويشغّل الأوامر داخل بيئة عمل معزولة ويرتّب المخرجات. |
| توزيع العمل | يوزّع الخطوات المستقلة على وكلاء فرعيين، ثم يجمع نتائجهم. |
| ضبط الصلاحيات | تختار النموذج وأدوات الوكيل، وتراجع الإجراءات التي تحتاج موافقتك، مثل إرسال ملف. |

تشغيل الوكيل يعتمد على نموذج مفعّل وبيئة عمل مُعدّة. وجود الواجهة لحاله لا يعني أن الوكيل يقدر ينفّذ المهام.

## صور وشروحات

![معاينة محلية لصفحة الجوهرة، مع تحديد زر تسجيل الدخول](apps/web/public/launch/guides/aj-guide-sign-in-ar-poster.webp)

[شرح تسجيل الدخول](apps/web/public/launch/guides/aj-guide-sign-in-ar.mp4) يعرض الواجهة من نسخة اختبار محلية. [شرح إرسال مهمة ومراجعة الصلاحيات](apps/web/public/launch/guides/aj-guide-chat-ar.mp4) مثال توضيحي، مو محادثة حية.

![معاينة توضيحية لخطوات كتابة مهمة ومراجعة الصلاحيات](apps/web/public/launch/guides/aj-guide-chat-ar-poster.webp)

![واجهة شات الزائر على الجوال من اختبار المتصفح المحلي](assets/brand/aj-guest-mobile.webp)

لقطة من اختبار الواجهة على الجوال. الاختبار المحلي لا يعني أن النموذج مفعّل على الموقع.

## وين تفتح الجوهرة؟

- **الويب:** [aljwharah.ai](https://aljwharah.ai) هو نطاق المشروع. في النسخة المهيأة للاستضافة، المسار <code dir="ltr">/</code> يفتح مساحة الشات، والمسار <code dir="ltr">/about</code> يفتح صفحة التعريف. الواجهة تبدأ بشات الزائر، أما مساحة العمل والأدوات الخاصة فتتطلب تسجيل الدخول.
- **حالة الإطلاق:** نشر الشات على النطاق يحتاج استضافة جاهزة ونموذجًا وبيئة تنفيذ، ثم اختبارًا فعليًا من تسجيل الدخول إلى استلام النتيجة. واجهة الضيف موجودة، وتوليد الردود يتطلب تفعيل [خدمة ضيف مستقلة](infra/cloudflare/aj-guest/README.md).
- **ويندوز:** مسارا بناء [المثبّت](docs/aj-windows-installer.md) و[حزمة Microsoft Store](docs/aj-windows-store.md) موثّقان. ما فيه رابط تنزيل عام أو إصدار متجر منشور حاليًا.

## كيف تشتغل؟

واجهة الويب تتصل بواجهة الخادم لتسجيل الدخول وإدارة المحادثات. خدمة تنفيذ في الخلفية تشغّل المهام وتتصل بالنموذج؛ وتحفظ قاعدة PostgreSQL الحسابات والمحادثات. المتصفح والطرفية يشتغلان داخل بيئة معزولة منفصلة عن الخادم، بينما تُضبط بيانات النموذج على الخادم أو عبر حساب المستخدم حسب إعداد النسخة.

## تشغيل سريع من المصدر

تحتاج خادم Linux تتحكم فيه، مع Docker Engine وإضافة Compose وGit وOpenSSL. الأوامر تشغّل الخدمات على الخادم محليًا ولا تنشرها على الإنترنت:

</div>

```bash
git clone --depth 1 --branch main https://github.com/Aljwharah-ai/xAl-jwharah.git
cd xAl-jwharah
bash infra/compose/configure-aj.sh
docker compose --env-file .env -f infra/compose/docker-compose.yml up -d --build
docker compose --env-file .env -f infra/compose/docker-compose.yml ps
curl -fsS -H 'Host: aljwharah.ai' http://127.0.0.1:5173/api/auth/capabilities
```

<div dir="rtl">

1. تحقّق أن فحص المصادقة يُرجع JSON وفيه <code dir="ltr">registrationOpen: false</code> للإعداد الخاص. هذا الفحص لا يختبر ردود النموذج.
2. أنشئ [حساب المالك بطريقة خاصة](docs/self-host-accounts.md#installations-without-email)، واضبط [النموذج](docs/self-host-models.md) و[بيئة عمل الوكيل](docs/self-host-sandbox-providers.md).
3. بعد تجهيز دخول آمن عبر HTTPS، جرّب تسجيل الدخول وإرسال مهمة حقيقية قبل نشر نسختك للزوار. اتبع [دليل النشر على Linux أو Railway](docs/al-jwharah-deployment.md). احفظ المفاتيح والأسرار في إعدادات الخادم، مو في Git.

</div>

## English quick summary

Al jwharah (Aj) is a self-hosted AI agent workspace. Start a task in chat and let an agent work with an isolated browser, terminal, and files, or delegate independent steps. Signed-in workspaces need a configured model and computer runtime. The guest UI requires a separate enabled inference service. No public Windows installer or Store listing is available yet. See the [deployment guide](docs/al-jwharah-deployment.md) and [brand kit](assets/brand/README.md).

[الترخيص · License](LICENSE) · [الإشعارات · Notices](NOTICE)

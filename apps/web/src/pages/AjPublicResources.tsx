import { ArrowUpRight, BookOpen, Mail, MessageCircle } from "lucide-react";
import "./aj-public-resources.css";

export const AJ_SITE = "https://aljwharah.ai";
const COMPANY = "Abdulrhman-io LLC";
const REPOSITORY = "https://github.com/Aljwharah-ai/xAl-jwharah";
const WHATSAPP = "https://wa.me/966580080809";
const providers = ["OpenAI", "Claude", "Google Gemini", "GitHub Copilot"];
const channels = [
  { address: "aljwharah", ar: "الجوهرة", en: "Al jwharah" },
  { address: "info", ar: "استفسارات عامة", en: "General questions" },
  { address: "ads", ar: "الإعلانات", en: "Advertising" },
  { address: "sos", ar: "بلاغات عاجلة عن الخدمة", en: "Urgent service reports" },
  { address: "admin", ar: "إدارة المشروع", en: "Project administration" },
  { address: "support", ar: "الدعم الفني", en: "Technical support" },
] as const;

const guides = {
  ar: [
    [
      "ابدأ من تسجيل الدخول",
      "سجّل بحساب أُعدّ لك، ثم افتح مساحة العمل. التسجيل العام مو شرط لاستضافة خاصة.",
    ],
    [
      "كلّف وكيلك بمهمة",
      "اكتب المطلوب، وحدّد النتيجة اللي تبيها. راجع المصادر والملفات والموافقات من داخل المحادثة.",
    ],
    [
      "اختر نموذجًا واتصالًا",
      "من الإعدادات افتح «النماذج». استخدم طريقة الربط الرسمية المتاحة في نسختك، وراجع صلاحيات المزوّد.",
    ],
  ],
  en: [
    [
      "Start at sign-in",
      "Use an account provisioned for you, then open your workspace. A private deployment can keep public registration closed.",
    ],
    [
      "Give your agent a task",
      "Describe the result you want. Review sources, files and approval requests in the conversation.",
    ],
    [
      "Choose a model connection",
      "Open Models in Settings. Use the official sign-in methods available for your deployment and review the provider permissions.",
    ],
  ],
};

const videos = [
  {
    id: "sign-in",
    ar: "من الموقع إلى تسجيل الدخول",
    en: "From the site to sign-in",
    detailAr: "عرض من النسخة المحلية لواجهة الجوهرة.",
    detailEn: "Recorded on a local Aj preview.",
  },
  {
    id: "chat",
    ar: "إعطاء الوكيل مهمة",
    en: "Giving the agent a task",
    detailAr: "مثال توضيحي لطريقة كتابة الطلب والمراجعة.",
    detailEn: "Illustrated guide to giving a task and reviewing results.",
  },
] as const;

type Language = "ar" | "en";

export function AjPublicResources({ language }: { language: Language }) {
  const ar = language === "ar";
  return (
    <div className="aj-resources">
      <section className="aj-resources__providers" aria-labelledby="aj-providers-title">
        <h2 id="aj-providers-title">{ar ? "خيارات ربط النماذج" : "Model connection options"}</h2>
        <ul aria-label={ar ? "مزودو النماذج" : "Model providers"}>
          {providers.map((provider) => (
            <li key={provider} dir="ltr">
              {provider}
            </li>
          ))}
        </ul>
        <p>
          {ar
            ? "تختلف طرق الربط حسب النسخة والمزوّد. ذكر الأسماء لا يعني شراكة أو اعتمادًا."
            : "Connection methods vary by deployment and provider. Names are for identification, not affiliation or endorsement."}
        </p>
      </section>
      <section id="aj-guides" aria-labelledby="aj-guides-title">
        <h2 id="aj-guides-title">{ar ? "دليل البداية" : "Quick start"}</h2>
        <ol className="aj-resources__guides">
          {guides[language].map(([title, body], index) => (
            <li key={title}>
              <span className="aj-resources__guide-number" aria-hidden="true">
                0{index + 1}
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <div className="aj-resources__videos">
          {videos.map((video) => {
            const url = `/launch/guides/aj-guide-${video.id}-ar`;
            const title = video[language];
            return (
              <figure key={video.id}>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={`${url}-poster.webp`}
                  aria-label={title}
                >
                  <source src={`${url}.mp4`} type="video/mp4" />
                  <track kind="captions" src={`${url}.vtt`} label="العربية" srcLang="ar" />
                </video>
                <figcaption>
                  <strong>{title}</strong>
                  <span>{ar ? video.detailAr : video.detailEn}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
      <section id="aj-contact" aria-labelledby="aj-contact-title">
        <h2 id="aj-contact-title">{ar ? "تواصل مع الجوهرة" : "Contact Al jwharah"}</h2>
        <AjContactLinks language={language} />
      </section>
      <AjRights language={language} />
    </div>
  );
}

function AjContactLinks({ language }: { language: Language }) {
  const ar = language === "ar";
  return (
    <>
      <a className="aj-resources__whatsapp" href={WHATSAPP} target="_blank" rel="noreferrer">
        <MessageCircle size={20} aria-hidden="true" />
        <span>{ar ? "واتساب الجوهرة" : "Al jwharah WhatsApp"}</span>
        <bdi>+966 58 008 0809</bdi>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <ul className="aj-resources__emails">
        {channels.map((channel) => (
          <li key={channel.address}>
            <a href={`mailto:${channel.address}@aljwharah.ai`}>
              <Mail size={17} aria-hidden="true" />
              <span>
                {channel[language]}
                <bdi>{channel.address}@aljwharah.ai</bdi>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p>
        {ar
          ? "بريد SOS لبلاغات الخدمة فقط، وليس لبلاغات الطوارئ."
          : "The SOS inbox is for urgent service reports, not emergency services."}
      </p>
    </>
  );
}

function AjRights({ language }: { language: Language }) {
  const ar = language === "ar";
  return (
    <p className="aj-resources__rights">
      <span dir="ltr">
        © {new Date().getUTCFullYear()} {COMPANY}
      </span>
      <span>
        {ar
          ? "حقوق هوية الجوهرة محفوظة. ترخيص البرمجيات منفصل."
          : "Al jwharah brand assets are reserved. The software has a separate license."}
      </span>
      <a href={`${REPOSITORY}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
        Apache-2.0
      </a>
      <a href={`${REPOSITORY}/blob/main/NOTICE`} target="_blank" rel="noreferrer">
        {ar ? "الإشعارات" : "Notices"}
      </a>
    </p>
  );
}

export function AjInAppHelp({ language }: { language: Language }) {
  const ar = language === "ar";
  return (
    <section
      className="aj-resources aj-resources--app"
      aria-labelledby="aj-help-title"
      lang={language}
      dir={ar ? "rtl" : "ltr"}
    >
      <h2 id="aj-help-title">{ar ? "المساعدة والتواصل" : "Help and contact"}</h2>
      <a
        className="aj-resources__whatsapp"
        href={`${AJ_SITE}/about#aj-guides`}
        target="_blank"
        rel="noreferrer"
      >
        <BookOpen size={19} aria-hidden="true" />
        <span>{ar ? "دليل البداية والفيديوهات" : "Quick start and tutorials"}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <AjContactLinks language={language} />
      <AjRights language={language} />
    </section>
  );
}

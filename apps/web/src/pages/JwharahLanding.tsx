import { ArrowDownToLine, ArrowRight, ArrowUpRight, Globe, Network, Terminal } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { AjPublicResources } from "./AjPublicResources";
import "./jwharah-landing.css";
import "./jwharah-motion.css";

const COPY = {
  ar: {
    alternate: "English",
    nav: "القدرات",
    signIn: "تسجيل الدخول",
    tag: "الجوهرة · مساحة العمل الذكية",
    headlineA: "من طلبك",
    headlineB: "إلى نتيجة.",
    description:
      "كلّف وكيلك في الجوهرة بمهمة من المحادثة. يقدر يستخدم متصفحًا وطرفية وملفات، ويوزّع خطوات المهمة على وكلاء فرعيين.",
    explore: "اكتشف القدرات",
    agent: "الجوهرة",
    stage: "الشاهين · الرمز الرسمي",
    stageTag: "تصميم الجوهرة",
    eyebrow: "قدرات الوكيل",
    featureTitle: "بيئة عمل كاملة لوكيلك",
    features: [
      {
        title: "متصفح",
        body: "يتصفح المواقع ويجمع المصادر ويراجع النتائج داخل بيئة العمل.",
      },
      {
        title: "طرفية وملفات",
        body: "يشغّل أوامر وأدوات معزولة ويرتّب مخرجات المهمة في ملفات.",
      },
      {
        title: "وكلاء فرعيون",
        body: "يوزّع خطوات العمل التي يمكن تنفيذها بالتوازي، ثم يجمع نتائجها.",
      },
    ],
    footer: "ابدأ من مساحة عملك",
    footerBody: "سجّل دخولك لتفتح الشات وتتابع المهام والنتائج.",
    windows: "تنزيل ويندوز",
    windowsUnavailable: "مثبّت ويندوز غير متاح للتنزيل حاليًا.",
    home: "الصفحة الرئيسية",
    skip: "تخطي إلى المحتوى",
  },
  en: {
    alternate: "العربية",
    nav: "Capabilities",
    signIn: "Sign in",
    tag: "Al jwharah · AI workspace",
    headlineA: "From your brief",
    headlineB: "to results.",
    description:
      "Give your Aj agent a task in chat. It can work with a browser, terminal and files, and delegate steps to subagents.",
    explore: "Explore capabilities",
    agent: "Al jwharah",
    stage: "Shaheen · Official emblem",
    stageTag: "Al jwharah design",
    eyebrow: "Agent capabilities",
    featureTitle: "A complete workspace for your agent",
    features: [
      {
        title: "Browser",
        body: "Browse websites, gather sources and review results inside the workspace.",
      },
      {
        title: "Terminal and files",
        body: "Run commands and tools in an isolated environment and organize the results into files.",
      },
      {
        title: "Subagents",
        body: "Delegate independent steps to run in parallel, then bring the results together.",
      },
    ],
    footer: "Start in your workspace",
    footerBody: "Sign in to open chat and follow your tasks and results.",
    windows: "Download for Windows",
    windowsUnavailable: "The Windows installer is not available to download yet.",
    home: "Home",
    skip: "Skip to content",
  },
} as const;

const FEATURE_ICONS = [Globe, Terminal, Network] as const;
const SIGN_IN = "/sign-in?next=%2Fapp";
const FALLBACK_ART = "/launch/aj-shaheen-fallback.webp";

// Set only when a verified installer has been published. Do not send visitors to upstream releases.
function releaseUrl(raw: string | undefined) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const WINDOWS_URL = releaseUrl(import.meta.env.VITE_AJ_WINDOWS_DOWNLOAD_URL);
const CINEMATIC_ART = "/launch/aj-shaheen-hero.webp";

export function JwharahLanding() {
  const [params] = useSearchParams();
  const { hash } = useLocation();
  // A direct link can arrive before this lazy page has rendered its anchor.
  useEffect(() => {
    if (/^#aj-[a-z0-9-]+$/.test(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView?.();
    }
  }, [hash]);
  const english = params.get("lang") === "en";
  const copy = COPY[english ? "en" : "ar"];
  const alternate = new URLSearchParams(params);
  alternate.set("lang", english ? "ar" : "en");

  return (
    <div className="aj-launch" lang={english ? "en" : "ar"} dir={english ? "ltr" : "rtl"}>
      <a className="aj-launch__skip" href="#aj-hero">
        {copy.skip}
      </a>
      <header className="aj-launch__header aj-launch__wrap">
        <a className="aj-launch__wordmark" href="#aj-hero" aria-label={copy.home}>
          <span className="aj-launch__mark" aria-hidden="true">
            Aj
          </span>
          <span dir="ltr">Al jwharah</span>
        </a>
        <nav className="aj-launch__nav" aria-label={english ? "Primary" : "التنقل الرئيسي"}>
          <a className="aj-launch__nav-capabilities" href="#aj-capabilities">
            {copy.nav}
          </a>
          <Link
            className="aj-launch__switch"
            to={{ search: alternate.toString(), hash }}
            lang={english ? "ar" : "en"}
            hrefLang={english ? "ar" : "en"}
          >
            {copy.alternate}
          </Link>
          <Link className="aj-launch__nav-signin" to={SIGN_IN}>
            {copy.signIn}
          </Link>
        </nav>
      </header>

      <main className="aj-launch__wrap">
        <section className="aj-launch__hero" id="aj-hero" aria-labelledby="aj-title">
          <div className="aj-launch__intro">
            <p className="aj-launch__eyebrow">
              <span aria-hidden="true" />
              {copy.tag}
            </p>
            <h1 id="aj-title">
              {copy.headlineA}
              <span>{copy.headlineB}</span>
            </h1>
            <p className="aj-launch__description">{copy.description}</p>
            <div className="aj-launch__actions">
              <Link className="aj-launch__cta" to={SIGN_IN}>
                {copy.signIn}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a className="aj-launch__secondary" href="#aj-capabilities">
                {copy.explore}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          <figure className="aj-launch__showcase">
            <div className="aj-launch__stage" data-cinematic="true">
              <div className="aj-launch__stage-grid" aria-hidden="true" />
              <div className="aj-launch__stage-orbit" aria-hidden="true" />
              <div className="aj-launch__stage-floor" aria-hidden="true" />
              <img
                className="aj-launch__falcon"
                src={CINEMATIC_ART}
                srcSet="/launch/aj-shaheen-hero-sm.webp 950w, /launch/aj-shaheen-hero.webp 1720w"
                sizes="(max-width: 54rem) 100vw, 58vw"
                alt=""
                width={1720}
                height={860}
                decoding="async"
                fetchPriority="high"
                onError={(event) => {
                  const image = event.currentTarget;
                  if (image.getAttribute("src") !== FALLBACK_ART) {
                    image.removeAttribute("srcset");
                    image.src = FALLBACK_ART;
                    if (image.parentElement) image.parentElement.dataset.cinematic = "false";
                  }
                }}
              />
              <span className="aj-launch__stage-tag">{copy.stageTag}</span>
              <span className="aj-launch__stage-number" aria-hidden="true">
                <bdi dir="ltr">AJ / 01</bdi>
              </span>
            </div>
            <figcaption>
              <span>{copy.stage}</span>
              <span dir="ltr">AL JWHARAH</span>
            </figcaption>
          </figure>
        </section>

        <section className="aj-launch__features" id="aj-capabilities" aria-labelledby="aj-features">
          <p className="aj-launch__eyebrow">
            <span aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <h2 id="aj-features">{copy.featureTitle}</h2>
          <div className="aj-launch__feature-grid">
            {copy.features.map(({ title, body }, i) => {
              const Icon = FEATURE_ICONS[i]!;
              return (
                <article className="aj-launch__feature" key={title}>
                  <div className="aj-launch__feature-detail">
                    <span className="aj-launch__feature-icon">
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <span dir="ltr" aria-hidden="true">
                      0{i + 1}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="aj-launch__start" aria-labelledby="aj-start">
          <img
            className="aj-launch__start-art"
            src="/launch/aj-shaheen-poster-sm.webp"
            alt=""
            width={560}
            height={700}
            loading="lazy"
          />
          <div>
            <h2 id="aj-start">{copy.footer}</h2>
            <p>{copy.footerBody}</p>
          </div>
          <div className="aj-launch__start-actions">
            <Link className="aj-launch__cta" to={SIGN_IN}>
              {copy.signIn}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {WINDOWS_URL ? (
              <a className="aj-launch__secondary" href={WINDOWS_URL}>
                {copy.windows}
                <ArrowDownToLine size={17} aria-hidden="true" />
              </a>
            ) : (
              <p className="aj-launch__availability">{copy.windowsUnavailable}</p>
            )}
          </div>
        </section>
        <AjPublicResources language={english ? "en" : "ar"} />
      </main>

      <footer className="aj-launch__footer aj-launch__wrap">
        <span>{copy.agent}</span>
        <span dir="ltr">ALJWHARAH.AI</span>
      </footer>
    </div>
  );
}

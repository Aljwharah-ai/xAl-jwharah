import { ArrowUp, BookOpen, Code2, PencilLine, Plus, Sparkles } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./aj-guest-chat.css";

const APP_SIGN_IN = "/sign-in?next=%2Fapp";
const FALLBACK_ENDPOINT = "/api/aj/guest";
const MAX_MESSAGE_LENGTH = 2000;
const REQUEST_TIMEOUT = 45000;

function guestEndpoint(configured?: string): string {
  if (!configured) return FALLBACK_ENDPOINT;
  try {
    const url = new URL(configured);
    if (url.protocol === "https:" && !url.username && !url.password && !url.hash) return url.href;
  } catch {
    // An invalid build-time endpoint must not override the same-origin default.
  }
  return FALLBACK_ENDPOINT;
}

type Availability = "checking" | "ready" | "disabled" | "unreachable";
type Turn = { id: number; question: string; answer?: string; error?: string };

const suggestions = [
  { icon: PencilLine, label: "اكتب", prompt: "ساعدني أكتب بريد عمل مختصر وواضح" },
  { icon: BookOpen, label: "تعلّم", prompt: "اشرح لي كيف أتعلم مهارة جديدة بخطوات عملية" },
  { icon: Code2, label: "برمج", prompt: "اشرح الفرق بين async و await بمثال بسيط" },
];

async function fetchGuest(
  endpoint: string,
  signal: AbortSignal,
  message?: string,
): Promise<Response> {
  return fetch(endpoint, {
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT)]),
    ...(message === undefined
      ? { method: "GET" }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        }),
  });
}

function readField(data: unknown, field: string): unknown {
  return data && typeof data === "object" && field in data
    ? (data as Record<string, unknown>)[field]
    : undefined;
}

function replyError(status: number): string {
  if (status === 429) return "وصلت للحد المؤقت لدردشة الضيف. انتظر قليلاً ثم جرّب مرة ثانية.";
  if (status === 401 || status === 403) return "تعذّر إرسال الرسالة كضيف. سجّل دخولك للمحادثة.";
  if (status === 400 || status === 413) return "لم تُقبل الرسالة. اختصرها أو اكتب رسالة جديدة.";
  return "ما وصل رد من الخدمة. جرّب إعادة الإرسال.";
}

export function AjGuestChat() {
  const endpoint = guestEndpoint(import.meta.env.VITE_AJ_GUEST_ENDPOINT);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [availability, setAvailability] = useState<Availability>("checking");
  const [healthAttempt, setHealthAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const nextId = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const exchange = useRef<AbortController | null>(null);
  const followLog = useRef(true);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const result = await fetchGuest(endpoint, controller.signal);
        if (!result.ok) throw new Error("Guest status unavailable");
        const enabled = readField(await result.json(), "enabled");
        if (typeof enabled !== "boolean") throw new Error("Invalid guest status");
        if (!controller.signal.aborted) setAvailability(enabled ? "ready" : "disabled");
      } catch {
        if (!controller.signal.aborted) setAvailability("unreachable");
      }
    })();
    return () => controller.abort();
  }, [endpoint, healthAttempt]);

  useEffect(() => () => exchange.current?.abort(), []);

  useEffect(() => {
    if (log.current && followLog.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  function startNew() {
    exchange.current?.abort();
    exchange.current = null;
    followLog.current = true;
    setPending(false);
    setTurns([]);
    setDraft("");
    input.current?.focus();
  }

  async function send(message: string, retryId?: number) {
    const question = message.trim();
    if (
      exchange.current ||
      availability !== "ready" ||
      !question ||
      question.length > MAX_MESSAGE_LENGTH
    )
      return;

    const controller = new AbortController();
    exchange.current = controller;
    followLog.current = true;
    const id = retryId ?? ++nextId.current;
    setPending(true);
    if (retryId === undefined) {
      setDraft("");
      setTurns((current) => [...current, { id, question }]);
    } else {
      setTurns((current) => current.map((turn) => (turn.id === id ? { id, question } : turn)));
    }

    function finish(update: Turn) {
      if (!controller.signal.aborted) {
        setTurns((current) => current.map((turn) => (turn.id === id ? update : turn)));
      }
    }

    try {
      const response = await fetchGuest(endpoint, controller.signal, question);
      if (!response.ok) {
        finish({ id, question, error: replyError(response.status) });
        return;
      }
      const answer = readField(await response.json(), "answer");
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Empty guest response");
      finish({ id, question, answer });
    } catch {
      finish({ id, question, error: replyError(0) });
    } finally {
      if (exchange.current === controller) {
        exchange.current = null;
        setPending(false);
      }
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <main className="aj-guest" lang="ar" dir="rtl">
      <header className="aj-guest__header">
        <div className="aj-guest__brand">
          <img src="/icon-192.png" alt="" width="36" height="36" />
          <span dir="ltr">Al jwharah</span>
          <span className="aj-guest__badge">ضيف</span>
        </div>
        <nav aria-label="التنقّل" className="aj-guest__nav">
          <Link to="/about">
            عن <bdi>Aj</bdi>
          </Link>
          <Link className="aj-guest__signin" to={APP_SIGN_IN}>
            تسجيل الدخول
          </Link>
        </nav>
      </header>
      <section className="aj-guest__stage" aria-label="دردشة الضيف">
        {turns.length ? (
          <>
            <div className="aj-guest__toolbar">
              <h1>دردشة الضيف</h1>
              <button type="button" className="aj-guest__new" onClick={startNew}>
                <Plus size={17} aria-hidden="true" /> محادثة جديدة
              </button>
            </div>
            <div
              className="aj-guest__log"
              ref={log}
              role="log"
              aria-label="رسائل المحادثة"
              onScroll={(event) => {
                const node = event.currentTarget;
                followLog.current = node.scrollHeight - node.scrollTop - node.clientHeight < 96;
              }}
            >
              <div className="aj-guest__turns">
                {turns.map((turn) => (
                  <div className="aj-guest__turn" key={turn.id}>
                    <article className="aj-guest__question" aria-label="أنت">
                      <p dir="auto">{turn.question}</p>
                    </article>
                    <article className="aj-guest__reply" aria-label="Al jwharah">
                      <span className="aj-guest__agent" dir="ltr">
                        <Sparkles size={15} aria-hidden="true" /> Aj
                      </span>
                      {turn.answer ? (
                        <p dir="auto">{turn.answer}</p>
                      ) : turn.error ? (
                        <>
                          <p className="aj-guest__failure">{turn.error}</p>
                          <button
                            className="aj-guest__retry"
                            type="button"
                            disabled={pending}
                            onClick={() => void send(turn.question, turn.id)}
                          >
                            إعادة الإرسال
                          </button>
                        </>
                      ) : (
                        <p className="aj-guest__waiting">
                          بانتظار الرد<span aria-hidden="true">…</span>
                        </p>
                      )}
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="aj-guest__welcome">
            <img src="/icon-192.png" alt="" width="64" height="64" />
            <h1>وش أقدر أساعدك فيه؟</h1>
            <p>
              ابدأ دردشة مع <bdi>Al jwharah</bdi> بدون حساب.
            </p>
            {availability === "ready" && (
              <div className="aj-guest__suggestions">
                {suggestions.map(({ icon: Icon, label, prompt }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setDraft(prompt);
                      input.current?.focus();
                    }}
                  >
                    <Icon size={16} aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="aj-guest__dock">
          {availability !== "ready" && (
            <div className="aj-guest__availability" role="status">
              {availability === "checking" ? (
                "نتحقق من توفر دردشة الضيف…"
              ) : (
                <>
                  <span>
                    {availability === "disabled"
                      ? "دردشة الضيف غير مفعّلة حالياً."
                      : "ما قدرنا نتصل بخدمة دردشة الضيف."}
                  </span>
                  {availability === "unreachable" && (
                    <button
                      type="button"
                      className="aj-guest__retry"
                      onClick={() => {
                        setAvailability("checking");
                        setHealthAttempt((value) => value + 1);
                      }}
                    >
                      تحقّق مرة ثانية
                    </button>
                  )}
                  <Link to={APP_SIGN_IN}>سجّل دخولك</Link>
                </>
              )}
            </div>
          )}
          <form className="aj-guest__composer" onSubmit={onSubmit} aria-label="إرسال رسالة">
            <textarea
              aria-label="رسالتك"
              aria-describedby="aj-guest-note"
              dir="auto"
              ref={input}
              rows={1}
              value={draft}
              maxLength={MAX_MESSAGE_LENGTH}
              readOnly={pending}
              disabled={availability !== "ready"}
              placeholder="اسأل الجوهرة…"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
            />
            <button
              type="submit"
              className="aj-guest__send"
              aria-label="إرسال"
              disabled={availability !== "ready" || pending || !draft.trim()}
            >
              <ArrowUp size={20} aria-hidden="true" />
            </button>
          </form>
          <p className="aj-guest__note" id="aj-guest-note">
            تختفي المحادثة عند مغادرة الصفحة. الرد لا يعتمد على الرسائل السابقة. لا ترسل معلومات
            حسّاسة.
          </p>
        </div>
      </section>
    </main>
  );
}

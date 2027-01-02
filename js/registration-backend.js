/*
 * Sends registrations to the club's Google Sheet through registration/apps-script.gs.
 *
 *   WebForge.backend = {
 *     isFake: false,
 *     submit(registration) -> Promise of one of:
 *       { status: "saved" }        only when the script has confirmed the save
 *       { status: "rejected", message: { en, ar } }
 *       { status: "unconfirmed" }  no clear answer after 30 seconds
 *   }
 *
 * It is sent without cookies. With them, Google shows an error page instead of running the script
 * for some people who are signed in to two Google accounts.
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});

  // This address is public by design. It can add a registration but never read one.
  const URL =
    "https://script.google.com/macros/s/AKfycbwaTHKGlYWYXKk8Jd3b_9LXRksiTaZiw-jNwIKgfj7UzkqnxY9yFfQrGe4BhLnKMOq5/exec";
  const EVENT = "webforge262";
  const SOURCE = "acm-event-registration";
  const WAIT = 30000;

  // The script answers in English. The first match is shown in the reader's language.
  const REASONS = [
    [
      /already registered/i,
      {
        en: "This email or university ID is already registered.",
        ar: "الإيميل أو الرقم الجامعي مسجّل من قبل.",
      },
    ],
    [
      /please wait|is busy/i,
      {
        en: "Please wait a few minutes, then try again.",
        ar: "انتظر كم دقيقة ثم حاول مرة ثانية.",
      },
    ],
    [
      /closed|not open/i,
      {
        en: "Registration is not open right now.",
        ar: "التسجيل مو مفتوح حاليًا.",
      },
    ],
    [
      /missing |invalid |must be|too long|valid emails/i,
      {
        en: "Some details are not valid. Check them and try again.",
        ar: "بعض البيانات غير صحيحة. راجعها وحاول مرة ثانية.",
      },
    ],
  ];
  const OTHER = {
    en: "Something went wrong on our side. Please contact the club.",
    ar: "صار خطأ من عندنا. تواصل مع النادي.",
  };

  function readAnswer(message) {
    if (message === "OK") return { status: "saved" };
    if (/could not be confirmed/i.test(message))
      return { status: "unconfirmed" };
    const reason = REASONS.find(([pattern]) => pattern.test(message));
    return { status: "rejected", message: reason ? reason[1] : OTHER };
  }

  function newId() {
    const bytes = root.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  WebForge.backend = {
    isFake: false,

    async submit(registration) {
      const { teammates, ...fields } = registration;
      const requestId = newId();
      const body = new URLSearchParams({
        ...fields,
        teamMembers: teammates.join(", "),
        event: EVENT,
        requestId,
        replyAs: "json",
      });
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), WAIT);
      try {
        const reply = await fetch(URL, {
          method: "POST",
          body,
          credentials: "omit",
          signal: stop.signal,
        });
        const data = await reply.json();
        if (
          data.source === SOURCE &&
          data.event === EVENT &&
          data.requestId === requestId
        )
          return readAnswer(String(data.message));
      } catch {
        // No readable answer. The registration may or may not be saved.
      } finally {
        clearTimeout(timer);
      }
      return { status: "unconfirmed" };
    },
  };
})(globalThis);

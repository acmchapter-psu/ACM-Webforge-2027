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
 * The page cannot read a normal reply from Apps Script, so the form is posted into a hidden
 * frame and the script answers with a message.
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});

  // This address is public by design. It can add a registration but never read one.
  const URL =
    "https://script.google.com/macros/s/AKfycbwaTHKGlYWYXKk8Jd3b_9LXRksiTaZiw-jNwIKgfj7UzkqnxY9yFfQrGe4BhLnKMOq5/exec";
  const EVENT = "webforge262";
  const SOURCE = "acm-event-registration";
  const WAIT = 30000;
  // Google shows the reply in a sandbox, whose origin can appear as "null".
  const GOOGLE =
    /^(null|https:\/\/([a-z0-9-]+\.)*(googleusercontent|google)\.com)$/i;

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

    submit(registration) {
      const { teammates, ...fields } = registration;
      const requestId = newId();
      const values = {
        ...fields,
        teamMembers: teammates.join(", "),
        event: EVENT,
        requestId,
      };

      const frame = document.createElement("iframe");
      frame.name = `registration-${requestId}`;
      frame.hidden = true;
      const form = document.createElement("form");
      form.action = URL;
      form.method = "POST";
      form.target = frame.name;
      form.hidden = true;
      for (const [name, value] of Object.entries(values)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.append(input);
      }

      return new Promise((resolve) => {
        function finish(answer) {
          root.removeEventListener("message", receive);
          clearTimeout(timer);
          form.remove();
          frame.remove();
          resolve(answer);
        }
        function receive({ origin, data }) {
          if (!GOOGLE.test(origin) || !data || data.source !== SOURCE) return;
          if (data.event !== EVENT || data.requestId !== requestId) return;
          finish(readAnswer(String(data.message)));
        }
        const timer = setTimeout(
          () => finish({ status: "unconfirmed" }),
          WAIT,
        );
        root.addEventListener("message", receive);
        document.body.append(frame, form);
        form.submit();
      });
    },
  };
})(globalThis);

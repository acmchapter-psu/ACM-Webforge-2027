/*
 * Where registrations are sent. This version is fake: it saves and sends nothing.
 *
 * To connect the real service, replace this file and keep the same shape:
 *
 *   WebForge.backend = {
 *     isFake: false,
 *     submit(registration) -> Promise of one of:
 *       { status: "saved" }        only when the server has confirmed the save
 *       { status: "rejected", message: { en, ar } }
 *       { status: "unconfirmed" }  no clear answer, for example after 30 seconds
 *   }
 *
 * While isFake is true the page shows a test notice and never claims to have registered anyone.
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});

  WebForge.backend = {
    isFake: true,
    // The test notice on the page lets you choose which result to see.
    nextStatus: "saved",

    submit() {
      const result = { status: this.nextStatus };
      if (result.status === "rejected") {
        result.message = {
          en: "This is a sample rejection message.",
          ar: "هذي رسالة رفض تجريبية.",
        };
      }
      return new Promise((resolve) => setTimeout(() => resolve(result), 600));
    },
  };
})(globalThis);

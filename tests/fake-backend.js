/* A stand-in for js/registration-backend.js that saves and sends nothing. Used by the tests. */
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

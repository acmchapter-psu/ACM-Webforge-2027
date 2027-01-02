/*
 * Every event fact lives here and nowhere else.
 * A value of null shows as "To be announced" on the site.
 *
 * Dates: "2027-03-14". They are written out in English and Arabic for you.
 * Times and places: { en: "4:00 PM to 6:00 PM", ar: "من 4:00 إلى 6:00 مساءً" }
 *
 * After a change, run: npm run sync
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});

  const format = { en: "In person", ar: "حضوري" };
  const place = {
    en: "In person, room to be announced",
    ar: "حضوري، والقاعة نعلن عنها لاحقًا",
  };

  WebForge.facts = {
    workshop1: { date: "2027-01-10", time: null, format, place },
    workshop2: { date: "2027-01-11", time: null, format, place },
    workshop3: { date: "2027-01-13", time: null, format, place },

    workshops: { en: "Three, in person", ar: "ثلاث ورش حضورية" },

    competition: {
      date: "2027-01-16",
      time: null,
      format: { en: "One day, in person", ar: "يوم واحد، حضوري" },
      venue: null,
    },

    team: {
      max: 4,
      size: { en: "1 to 4 people", ar: "من شخص إلى 4 أشخاص" },
    },

    registration: {
      // "soon", "open" or "closed"
      status: "open",
    },

    contact: {
      url: "https://acmchapter-psu.github.io/acm-psu-website/contact.html",
      email: "acmchapter@psu.edu.sa",
      mailto: "mailto:acmchapter@psu.edu.sa",
    },

    // The AI assistant in the tool lists. Placeholder until the instructor decides.
    assistant: {
      name: "Claude",
      url: "https://claude.com/product/claude-code",
    },

    tools: {
      excalidraw: { name: "Excalidraw", url: "https://excalidraw.com" },
      stitch: { name: "Google Stitch", url: "https://stitch.google.com" },
      claudeDesign: {
        name: "Claude Design",
        url: "https://claude.com/product/design",
      },
      vscode: { name: "VS Code", url: "https://code.visualstudio.com" },
      node: { name: "Node.js", url: "https://nodejs.org" },
      git: { name: "Git", url: "https://git-scm.com" },
      github: { name: "GitHub", url: "https://github.com" },
      firebase: { name: "Firebase", url: "https://firebase.google.com" },
      vercel: { name: "Vercel", url: "https://vercel.com" },
      cloudflare: { name: "Cloudflare", url: "https://www.cloudflare.com" },
      searchConsole: {
        name: "Google Search Console",
        url: "https://search.google.com/search-console",
      },
      pagespeed: {
        name: "PageSpeed Insights",
        url: "https://pagespeed.web.dev",
      },
    },
  };
})(globalThis);

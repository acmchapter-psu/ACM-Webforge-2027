/* The parts that are the same on every page. `npm run sync` copies them into the HTML files. */

// In <head>: choose the language before anything is drawn, so the wrong one never shows.
const languageScript =
  `(function(h){h.classList.add("js");var l;` +
  `try{l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("webforge-language")}catch(e){}` +
  `if(l==="ar"){h.lang="ar";h.dir="rtl";h.classList.add("lang-pending");` +
  `setTimeout(function(){h.classList.remove("lang-pending")},3000)}` +
  // Fetch the main English font early. In Arabic the text files matter more, so the font waits.
  `else{var f=document.createElement("link");f.rel="preload";f.as="font";f.type="font/woff2";f.crossOrigin="";` +
  `f.href="assets/fonts/overpass-900.woff2";document.head.append(f)}` +
  `})(document.documentElement)`;

const head = () => `
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script>${languageScript}</script>
    <link rel="stylesheet" href="assets/styles/site.css" />
    <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="assets/icon-180.png" />
    `;

const MENU = [
  ["index.html", "nav.home"],
  ["workshops.html", "nav.workshops"],
  ["competition.html", "nav.competition"],
  ["rules.html", "nav.rules"],
  ["faq.html", "nav.faq"],
  ["team.html", "nav.team"],
];

function current(page, target) {
  if (page === target) return ' aria-current="page"';
  if (page.startsWith("workshop-") && target === "workshops.html")
    return ' aria-current="true"';
  return "";
}

const header = (page) => `
    <a class="skip" href="#main" data-i18n="site.skip"></a>
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="index.html" data-i18n="site.name"></a>
        <nav id="menu" class="menu" aria-label="" data-i18n-aria-label="site.menuLabel">
          <ul>
${MENU.map(([target, key]) => `            <li><a href="${target}"${current(page, target)} data-i18n="${key}"></a></li>`).join("\n")}
            <li class="sm:hidden"><a href="register.html"${current(page, "register.html")} data-i18n="nav.register"></a></li>
          </ul>
        </nav>
        <button id="language-button" class="btn-quiet needs-js" type="button"><span lang="ar" class="when-en">العربية</span><span lang="en" class="when-ar">English</span></button>
        <button id="menu-button" class="btn-quiet menu-button" type="button" aria-expanded="false" aria-controls="menu" data-i18n="site.menu"></button>
        <a class="btn btn-yellow header-register" href="register.html"${current(page, "register.html")} data-i18n="nav.register"></a>
      </div>
    </header>
    `;

const footer = () => `
    <footer class="site-footer">
      <div class="wrap">
        <div class="logos">
          <img src="assets/acm-logo.webp" width="88" height="88" alt="" data-i18n-alt="logo.acm" loading="lazy" />
          <img src="assets/ccis-logo.webp" width="276" height="70" alt="" data-i18n-alt="logo.ccis" loading="lazy" />
          <img src="assets/psu-logo.webp" width="280" height="88" alt="" data-i18n-alt="logo.psu" loading="lazy" />
        </div>
        <div class="sign">
          <p class="font-semibold" data-i18n="site.organizedBy"></p>
          <p>
            <a class="link" href="" data-fact-href="contact.url" data-i18n="site.contact"></a>
            <span data-i18n="site.orEmail"></span>
            <a class="link" dir="ltr" href="" data-fact-href="contact.mailto" data-fact="contact.email"></a>
          </p>
        </div>
      </div>
    </footer>
    `;

module.exports = { head, header, footer };

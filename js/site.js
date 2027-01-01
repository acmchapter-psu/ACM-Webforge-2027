/* Runs on every page: language switch and phone menu. */
(function () {
  const html = document.documentElement;

  // The script in the page head has already chosen the language and set it on <html>.
  WebForge.setLanguage(html.lang);

  document.getElementById("language-button").addEventListener("click", () => {
    WebForge.setLanguage(WebForge.language === "ar" ? "en" : "ar");
    // A shared link can end in ?lang=ar. Drop it, or a reload would undo this choice.
    if (new URLSearchParams(location.search).has("lang")) {
      history.replaceState(null, "", location.pathname + location.hash);
    }
  });

  const menuButton = document.getElementById("menu-button");
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    menu.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  };
  menuButton.addEventListener("click", () =>
    setMenu(!menu.classList.contains("open")),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
})();

// Colours and fonts come from the variables at the top of assets/styles/input.css.
// To change the theme, start there.
const color = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ["./*.html", "./js/*.js", "./tools/shell.js"],
  theme: {
    extend: {
      colors: {
        page: color("page"),
        panel: color("panel"),
        ink: color("ink"),
        muted: color("muted"),
        line: color("line"),
        accent: color("accent"),
        "on-accent": color("on-accent"),
        yellow: color("yellow"),
        error: color("error"),
      },
      fontFamily: { sans: "var(--font)", sign: "var(--font-sign)" },
    },
  },
};

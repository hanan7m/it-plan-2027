// Inline fonts and the department logo into one self-contained index.html.
const fs = require("fs"), path = require("path");
const here = __dirname, assets = path.join(here, "assets");
const b64 = p => fs.readFileSync(path.join(assets, p)).toString("base64");
const html = fs.readFileSync(path.join(here, "src.html"), "utf8")
  .replace("__CAIRO_AR__", b64("cairo-arabic-wght-normal.woff2"))
  .replace("__CAIRO_LA__", b64("cairo-latin-wght-normal.woff2"))
  .replace("__RUQAA_AR__", fs.readFileSync(path.join(here, "assets/ruqaa-ar.woff2")).toString("base64"))
  .replace("__RUQAA_LA__", fs.readFileSync(path.join(here, "assets/ruqaa-la.woff2")).toString("base64"))
  .replaceAll("__LOGO__", fs.readFileSync(path.join(here, "assets/it.png")).toString("base64"))
  .replaceAll("__AOL__", fs.readFileSync(path.join(here, "assets/aol.png")).toString("base64"))
  .replaceAll("__AKAD__", fs.readFileSync(path.join(here, "assets/akademiati.png")).toString("base64"))
  .replaceAll("__TAMO__", fs.readFileSync(path.join(here, "assets/tamoohi.png")).toString("base64"))
  .replaceAll("__AAN__", fs.readFileSync(path.join(here, "assets/aan-logo.svg")).toString("base64"))
  .replaceAll("__TAMK__", fs.readFileSync(path.join(here, "assets/tamkeen-icon.svg")).toString("base64"));
// tech motion layer, kept in its own files: styles before </head>, script before </body>
const opt = p => fs.existsSync(path.join(assets, p)) ? fs.readFileSync(path.join(assets, p), "utf8") : "";
const mcss = opt("motion.css"), mjs = opt("motion.js");
// optional snapshot of the live database (SEED=path/to/seed.json) for copies served outside Claude
const seed = process.env.SEED ? "<script>window.__PLAN_SEED=" + JSON.stringify(JSON.parse(fs.readFileSync(path.resolve(process.env.SEED), "utf8"))).replace(/</g, "\\u003c") + "</script>\n" : "";
const out = html
  .replace("</head>", () => (mcss ? "<style>" + mcss + "</style>\n" : "") + seed + "</head>")
  .replace(/<\/body>(?![\s\S]*<\/body>)/, () => (mjs ? "<script>" + mjs.replace(/<\/script/gi, "<\\/script") + "</script>\n" : "") + "</body>");
fs.writeFileSync(path.resolve(here, process.env.OUT || "index.html"), out);
console.log("index.html", html.length);

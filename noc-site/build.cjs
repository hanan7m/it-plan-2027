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
fs.writeFileSync(path.join(here, "index.html"), html);
console.log("index.html", html.length);

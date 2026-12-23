/**
 * Draws the pictures shown when a page is shared (static/og/*.jpg), in the "Pastel idol
 * stage" look. Run it again after changing the portrait, the palette or the wording:
 *
 *   node scripts/og.ts
 *
 * Some apps crop the picture to its centre square, so all text has to fit in there.
 *
 * /calendar's picture is fixed like the others: never draw events, busy times or dates on it.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const read = (path: string) => readFileSync(path, "utf8");
const base64 = (path: string) => readFileSync(path).toString("base64");

const palette = /:root \{[^}]+\}/.exec(read("src/app.css"))?.[0];
if (!palette) throw new Error("No :root palette in src/app.css");

const FONT = "node_modules/@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c";
const fonts = ["latin", "japanese"].flatMap((subset) =>
  [500, 800].map(
    (weight) =>
      `@font-face { font-family: "Rounded ${subset}"; font-weight: ${weight}; src: url(data:font/woff2;base64,${base64(`${FONT}-${subset}-${weight}-normal.woff2`)}); }`,
  ),
);
const portrait = `data:image/jpeg;base64,${base64("src/lib/assets/images/thomas.jpg")}`;

const GLINT = "M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12 6.6-.9 11.1-5.4 12-12z";
const glint = (x: number, y: number, size: number, colour: string) =>
  `<svg viewBox="0 0 24 24" style="left:${x}px;top:${y}px;width:${size}px;color:${colour}"><path fill="currentColor" d="${GLINT}"/></svg>`;

/** Sizes in px. Long titles wrap or shrink to stay inside the centre square. */
type Sizes = { title: number; portrait: number };
const DEFAULT: Sizes = { title: 118, portrait: 286 };
const CALENDAR: Record<string, Sizes> = {
  en: { title: 112, portrait: 188 }, // two lines
  ja: { title: 80, portrait: 286 },
};

const html = (locale: string, title: string, subtitle: string, size: Sizes) => `<!doctype html>
<html lang="${locale}"><style>
${fonts.join("\n")}
${palette}
* { box-sizing: border-box; margin: 0; }
body {
  position: relative; width: 1200px; height: 630px; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-family: "Rounded latin", "Rounded japanese"; color: var(--foreground);
  background: linear-gradient(165deg, var(--stage-top), var(--stage-mid) 48%, var(--stage-bottom));
}
body > * { position: relative; }
.beam, .orb, svg { position: absolute; }
.beam {
  top: -80px; width: 560px; height: 760px; transform-origin: 50% 0; opacity: .6; filter: blur(10px);
  clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%);
  background: linear-gradient(180deg, transparent, #fff 14%, transparent 85%);
}
.orb { border-radius: 50%; filter: blur(60px); opacity: .42; }
.ring {
  padding: 9px; border-radius: 50%;
  background: conic-gradient(var(--idol-pink), var(--idol-lilac), var(--idol-blue), var(--idol-lilac), var(--idol-pink));
  box-shadow: 0 18px 44px -12px var(--idol-lilac), 0 0 70px 10px color-mix(in srgb, var(--idol-pink) 45%, transparent);
}
.ring img { display: block; width: ${size.portrait}px; height: ${size.portrait}px; border-radius: 50%; border: 7px solid var(--ring-inner); }
h1 {
  max-width: 582px; margin: 12px 0 8px; padding: 0 6px; font-size: ${size.title}px; line-height: 1.08; font-weight: 800; letter-spacing: -.02em; text-align: center;
  color: transparent; background: linear-gradient(100deg, var(--idol-title-from), var(--idol-title-via) 55%, var(--idol-title-to)); background-clip: text;
}
.ribbon { width: 190px; height: 9px; border-radius: 9px; background: linear-gradient(90deg, var(--idol-blue), var(--idol-lilac), var(--idol-pink)); }
p { margin-top: 10px; font-size: 54px; line-height: 1.3; font-weight: 500; }
</style><body>
<div class="orb" style="left:-160px;top:-190px;width:560px;height:560px;background:var(--idol-blue)"></div>
<div class="orb" style="right:-190px;bottom:-230px;width:620px;height:620px;background:var(--idol-pink)"></div>
<div class="beam" style="left:-60px;rotate:-24deg"></div>
<div class="beam" style="left:320px;rotate:2deg"></div>
<div class="beam" style="right:-60px;rotate:24deg"></div>
${glint(390, 60, 58, "var(--idol-pink)")}${glint(352, 190, 30, "var(--idol-blue)")}${glint(848, 186, 42, "var(--idol-lilac)")}
${glint(120, 130, 34, "var(--idol-pink)")}${glint(1040, 110, 40, "var(--idol-blue)")}${glint(90, 500, 40, "var(--idol-blue)")}${glint(1070, 510, 48, "#fff")}
<div class="ring"><img src="${portrait}"></div>
<h1>${title}</h1>
<div class="ribbon"></div>
<p>${subtitle}</p>
</body></html>`;

mkdirSync("static/og", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const locale of ["en", "ja"]) {
  const words = JSON.parse(read(`messages/${locale}.json`)) as Record<string, string>;
  const site = `${words.thomas}@${words.uchuu}`;
  const pictures = {
    home: [words.thomas, locale === "ja" ? "UIエンジニア" : "UI Engineer"],
    about: [words.AboutPage, site],
    calendar: [words.calendar_title, site],
  };
  for (const [name, [title, subtitle]] of Object.entries(pictures)) {
    await page.setContent(html(locale, title, subtitle, name === "calendar" ? CALENDAR[locale] : DEFAULT));
    await page.evaluate(() => document.fonts.ready);
    const fits = await page.evaluate(() =>
      [...document.querySelectorAll("h1, p")].every((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        const margin = 20;
        return left >= 285 + margin && right <= 915 - margin && top >= margin && bottom <= 630 - margin;
      }),
    );
    if (!fits) throw new Error(`The text on ${name}-${locale}.jpg would be cut off in a square crop`);
    await page.screenshot({ path: `static/og/${name}-${locale}.jpg`, type: "jpeg", quality: 88 });
  }
}
await browser.close();

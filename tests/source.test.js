import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const pages = [
  "index.html",
  "services.html",
  "portfolio.html",
  "about.html",
  "contact.html",
];
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("every public page provides semantic landmarks and production metadata", async () => {
  await Promise.all(
    pages.map(async (page) => {
      const html = await read(page);
      for (const landmark of ["<header", "<nav", "<main", "<footer"]) {
        assert.match(
          html,
          new RegExp(landmark),
          `${page} is missing ${landmark}`,
        );
      }
      assert.match(
        html,
        /<link[^>]*rel="canonical"[^>]*href="https:\/\/eidolonauto\.github\.io\/woodland-grain-works\//,
      );
      assert.doesNotMatch(html, /example\.com|href=["']#["']/);
    }),
  );
});

test("public page local asset and page references resolve", async () => {
  await Promise.all(
    pages.map(async (page) => {
      const html = await read(page);
      const references = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
        .map((match) => match[1])
        .filter((reference) => !/^(?:https?:|mailto:)/.test(reference));
      await Promise.all(
        references.map((reference) =>
          access(new URL(`../${reference.split("?")[0]}`, import.meta.url)),
        ),
      );
    }),
  );
});

test("homepage is an interactive navigation hub with four real destinations", async () => {
  const html = await read("index.html");
  assert.match(html, /id="workshop-doors"/);
  assert.equal((html.match(/data-workshop-scene/g) || []).length, 5);
  assert.equal((html.match(/data-portal/g) || []).length, 4);
  for (const destination of pages.slice(1))
    assert.match(html, new RegExp(`href="${destination}"`));
});

test("advanced motion has reduced-motion fallbacks", async () => {
  for (const path of [
    "css/animations.css",
    "css/pages/home.css",
    "css/pages/internal.css",
  ]) {
    assert.match(await read(path), /prefers-reduced-motion:\s*reduce/);
  }

  const motion = await read("js/motion.js");
  const spatial = await read("js/spatial-scenes.js");
  const animations = await read("css/animations.css");
  const home = await read("css/pages/home.css");
  const internal = await read("css/pages/internal.css");
  assert.match(motion, /initPageIntro/);
  assert.match(motion, /const approach/);
  assert.match(spatial, /initSpatialScenes/);
  assert.match(spatial, /data-workshop-scene/);
  assert.match(spatial, /requestAnimationFrame/);
  assert.match(spatial, /environment\.finePointer/);
  assert.match(spatial, /initEngravingReveals/);
  assert.match(spatial, /"dormant"/);
  assert.match(animations, /\.js:not\(\.is-ready\)/);
  assert.match(home, /\.depth-scene/);
  assert.match(home, /\.portal__index/);
  assert.match(home, /\.portal__index[\s\S]*right:\s*var\(--space-4\)/);
  const homepage = await read("index.html");
  assert.match(homepage, /scene-occluder--doors/);
  assert.match(homepage, /assets\/generated\/hd\/mountain\.png/);
  assert.match(homepage, /assets\/generated\/hd\/forest\.png/);
  assert.doesNotMatch(homepage, /assets\/generated\/3d\//);
  assert.match(home, /perspective:\s*72rem/);
  assert.match(internal, /clip-path:\s*inset\(0 0 100% 0\)/);
  const transitions = await read("js/page-transitions.js");
  assert.match(transitions, /sessionStorage/);
  assert.match(transitions, /history\.pushState/);
  assert.match(transitions, /closestWorkshopScene/);
  assert.match(transitions, /behavior:\s*"smooth"/);
  assert.match(transitions, /environment\.reducedMotion/);
  assert.match(animations, /page-dolly-out/);
});

test("supplied brand art is integrated without the unrelated image", async () => {
  const homepage = await read("index.html");
  const services = await read("services.html");
  const portfolio = await read("js/portfolio.js");
  const designNotes = await read("assets/generated/README.md");
  assert.match(homepage, /woodland-night-road-source\.jpg/);
  assert.match(homepage, /doors-heading__divider/);
  assert.doesNotMatch(homepage, /assets\/generated\/hd\/divider\.png/);
  assert.match(services, /capability__readout/);
  assert.doesNotMatch(services, /service-(?:laser|automotive|smart-home)\.png/);
  assert.doesNotMatch(`${homepage}${services}`, /\b(?:fire|angel|wing)\b/i);
  assert.doesNotMatch(portfolio, /assets\/branding\/source\//);
  assert.doesNotMatch(`${homepage}${portfolio}`, /woodland-night-road-v2\.jpg/);
  assert.match(
    designNotes,
    /unrelated fire-wing image[\s\S]*not stored or referenced/i,
  );
});

test("the layered hero has a frame and service illustrations can draw in", async () => {
  const home = await read("css/pages/home.css");
  const internal = await read("css/pages/internal.css");
  const services = await read("services.html");
  assert.match(home, /\.hero-visual\s*\{[^}]*aspect-ratio:\s*3\s*\/\s*2/);
  assert.match(internal, /\[pathLength="1"\]\s*\{[^}]*stroke-dashoffset:\s*1/);
  assert.ok((services.match(/pathLength="1"/g) ?? []).length >= 5);
});

test("brand and focus tokens remain centralized", async () => {
  const tokens = await read("css/tokens.css");
  const base = await read("css/base.css");
  assert.match(tokens, /--color-purple-700:\s*#4f0e70/);
  assert.match(tokens, /--color-gold-500/);
  assert.match(tokens, /--focus-ring/);
  assert.match(base, /\.shell[\s\S]*var\(--content-wide\)/);
});

test("portfolio studies are honest, linked, and keyboard accessible", async () => {
  const html = await read("portfolio.html");
  const script = await read("js/portfolio.js");
  assert.match(html, /They are not customer\s+projects/);
  assert.match(script, /<a class="project-card__link"/);
  assert.match(script, /href="portfolio\.html#\$\{project\.slug\}"/);
  assert.match(script, /"engraved-plate"/);
  assert.match(script, /"drawing-sheet"/);
  assert.match(script, /"acrylic-sample"/);
});

test("project note builder is useful without implying network submission", async () => {
  const html = await read("contact.html");
  const script = await read("js/project-note.js");
  assert.match(html, /data-project-note/);
  assert.match(html, /Nothing is sent or stored by this page/);
  assert.match(html, /data-note-fields\s+disabled/);
  assert.match(html, /data-note-action="download"/);
  assert.match(html, /data-note-action="copy"/);
  assert.match(html, /href="mailto:hello@woodlandgrain\.com"/);
  assert.match(html, /Open email draft/);
  assert.match(script, /encodeURIComponent\(note\.replace/);
  assert.match(script, /window\.location\.href = draft/);
  assert.doesNotMatch(html, /\s(?:form)?action\s*=/);
  assert.match(script, /\[data-note-fields\].{0,10}disabled = false/);
  assert.match(script, /navigator\.clipboard/);
  assert.match(script, /URL\.createObjectURL\(\s*new Blob/);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest/);
});

test("readers can skip to the main content and navigate without scripts", async () => {
  for (const page of pages) {
    const html = await read(page);
    assert.match(html, /class="skip-link"\s+href="#main-content"/);
    assert.match(html, /<main id="main-content" tabindex="-1">/);
  }
  assert.match(
    await read("css/components.css"),
    /\.no-js \.primary-nav\s*\{[^}]*visibility:\s*visible/,
  );
  assert.match(
    await read("js/page-transitions.js"),
    /link\.classList\.contains\("skip-link"\)/,
  );
});

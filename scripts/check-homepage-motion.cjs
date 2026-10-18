const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const htmlPath = path.join(root, ".next/server/app/index.html");
assert.ok(
  fs.existsSync(htmlPath),
  "production HTML is missing; run `pnpm run build` first",
);

const html = fs.readFileSync(htmlPath, "utf8");
const heroMatch = html.match(/<section class="hero">([\s\S]*?)<\/section>/);
assert.ok(heroMatch, "the homepage hero must be present in server-rendered HTML");
assert.match(heroMatch[1], /<h1 class="display-xl">Enterprise IT/);
assert.match(heroMatch[1], /<p class="hero-sub">[^<]*Nigerian businesses/);
assert.doesNotMatch(
  heroMatch[1],
  /data-hero(?:-root|-title)?(?:\s|=|\})/,
  "server-rendered hero content must not opt into a delayed visibility gate",
);
assert.doesNotMatch(
  html,
  /staxis-motion/,
  "server-rendered HTML must not install a pre-paint visibility gate",
);

const stylesheetPaths = [...html.matchAll(/<link\b[^>]*href="(\/_next\/static\/chunks\/[^\"]+\.css)"/g)]
  .map((match) => path.join(root, ".next/static/chunks", path.basename(match[1])));
assert.ok(stylesheetPaths.length > 0, "the built page must link its production CSS");
const stylesheets = stylesheetPaths
  .filter((stylesheet) => fs.existsSync(stylesheet))
  .map((stylesheet) => fs.readFileSync(stylesheet, "utf8"));
assert.ok(stylesheets.length > 0, "linked production CSS files must exist");
assert.ok(
  stylesheets.every((css) => !css.includes(".staxis-motion")),
  "production CSS must not contain the pre-paint motion opacity gate",
);

console.log("Built homepage HTML contains a visible, ungated hero.");

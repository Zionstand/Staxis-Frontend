const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function loadTsModule(filePath, customRequire = require) {
  const source = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const moduleObj = { exports: {} };
  vm.runInNewContext(outputText, {
    exports: moduleObj.exports,
    module: moduleObj,
    require: customRequire,
    URL,
    URLSearchParams,
    process,
  });
  return moduleObj.exports;
}

// ── 1. Open redirect protection (lib/safe-redirect.ts) ───────────────────────
const safeRedirect = loadTsModule("lib/safe-redirect.ts");

for (const valid of [
  "/dashboard",
  "/a/dashboard",
  "/onboarding?step=2",
  "/support/123?tab=messages#latest",
  "/",
]) {
  assert.equal(
    safeRedirect.isSafeInternalPath(valid),
    true,
    `Expected safe internal path: ${valid}`,
  );
  assert.equal(safeRedirect.sanitizeInternalRedirect(valid), valid);
}

for (const invalid of [
  "https://evil.com",
  "http://evil.com/dashboard",
  "//evil.com",
  "//evil.com/dashboard",
  "/\\evil.com",
  "/dashboard\\evil",
  "javascript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "",
  "   ",
  " /dashboard",
  "/dashboard\r\nSet-Cookie: a=b",
  null,
  undefined,
]) {
  assert.equal(
    safeRedirect.isSafeInternalPath(invalid),
    false,
    `Expected rejected redirect target: ${String(invalid)}`,
  );
  assert.equal(
    safeRedirect.sanitizeInternalRedirect(invalid, "/dashboard"),
    "/dashboard",
    `Expected fallback for: ${String(invalid)}`,
  );
}

// ── 2. Server cookie gate helper (lib/auth-gate.ts) ──────────────────────────
const authGate = loadTsModule("lib/auth-gate.ts");

const protectedCases = [
  ["/dashboard", ""],
  ["/a/dashboard", ""],
  ["/a/team", "?tab=1"],
  ["/billing/invoices", ""],
  ["/support/123", ""],
  ["/settings", ""],
  ["/analytics", ""],
  ["/onboarding", ""],
  ["/it-manager", ""],
  ["/services/1", ""],
];

for (const [pathname, search] of protectedCases) {
  assert.equal(
    authGate.isProtectedPath(pathname),
    true,
    `Expected protected path: ${pathname}`,
  );
  assert.equal(
    authGate.getAuthRedirectUrl({
      pathname,
      search,
      hasAccessToken: false,
      hasRefreshToken: false,
    }),
    `/auth?next=${encodeURIComponent(pathname + search)}`,
    `Expected redirect for unauthenticated ${pathname}${search}`,
  );
  // Authenticated via accessToken OR refreshToken passes through
  assert.equal(
    authGate.getAuthRedirectUrl({
      pathname,
      search,
      hasAccessToken: true,
      hasRefreshToken: false,
    }),
    null,
  );
  assert.equal(
    authGate.getAuthRedirectUrl({
      pathname,
      search,
      hasAccessToken: false,
      hasRefreshToken: true,
    }),
    null,
  );
}

const publicCases = [
  "/",
  "/auth",
  "/auth/google/complete",
  "/forgot-password",
  "/verify-code",
  "/new-password",
  "/solutions/business-it",
  "/on-demand",
  "/on-demand/quote/tok-123",
  "/on-demand/track/tok-456",
  "/checkout",
  "/about",
  "/careers",
  "/case-studies",
  "/contact",
  "/ndpr",
  "/sla",
  "/blog/foo",
  "/audit",
  "/privacy",
  "/terms",
  "/api/revalidate",
  "/api/auth/google/start",
];

for (const pathname of publicCases) {
  assert.equal(
    authGate.isProtectedPath(pathname),
    false,
    `Expected public path NOT gated: ${pathname}`,
  );
  assert.equal(
    authGate.getAuthRedirectUrl({
      pathname,
      search: "",
      hasAccessToken: false,
      hasRefreshToken: false,
    }),
    null,
  );
}

// ── 3. Broadcast HTML Sanitizer (lib/sanitize-html.ts) ───────────────────────
const { sanitizeBroadcastHtml } = loadTsModule("lib/sanitize-html.ts");

const dirtyHtml = [
  '<p style="background:url(javascript:alert(1))">Hello <strong>world</strong></p>',
  "<script>alert('xss')</script>",
  '<img src="x" onerror="alert(1)" />',
  '<img src="data:image/svg+xml,<svg onload=alert(1)>" />',
  '<a href="javascript:alert(1)">Bad link</a>',
  '<a href="https://staxis.zionstand.com/pricing">Good link</a>',
  '<iframe src="https://evil.com"></iframe>',
].join("");

const cleanHtml = sanitizeBroadcastHtml(dirtyHtml);
assert.doesNotMatch(cleanHtml, /<script/i, "Must strip <script>");
assert.doesNotMatch(cleanHtml, /onerror/i, "Must strip inline event handlers");
assert.doesNotMatch(cleanHtml, /javascript:/i, "Must strip javascript: URIs");
assert.doesNotMatch(cleanHtml, /data:image\/svg/i, "Must strip data:image/svg+xml");
assert.doesNotMatch(cleanHtml, /\bstyle=/i, "Must strip style attributes");
assert.doesNotMatch(cleanHtml, /<iframe/i, "Must strip <iframe>");
assert.match(cleanHtml, /<strong>world<\/strong>/, "Must preserve safe formatting");
assert.match(
  cleanHtml,
  /href="https:\/\/staxis\.zionstand\.com\/pricing"/,
  "Must preserve safe https links",
);
assert.match(
  cleanHtml,
  /rel="noopener noreferrer"/,
  "Must enforce rel=noopener noreferrer on links",
);

// ── 4. Root Layout & CSS Font Variable Wiring ────────────────────────────────
const rootLayout = fs.readFileSync("app/layout.tsx", "utf8");
assert.match(rootLayout, /fraunces\.variable/, "Root layout must attach fraunces.variable");
assert.match(rootLayout, /inter\.variable/, "Root layout must attach inter.variable");
assert.match(
  rootLayout,
  /jetbrainsMono\.variable/,
  "Root layout must attach jetbrainsMono.variable",
);
assert.doesNotMatch(
  rootLayout,
  /JotformAgent/,
  "Root layout must not mount JotformAgent globally",
);

const staxisAppCss = fs.readFileSync("app/staxis-app.css", "utf8");
assert.match(staxisAppCss, /--f-body:\s*var\(--font-body\)/);
assert.match(staxisAppCss, /--f-mono:\s*var\(--font-mono\)/);
assert.match(staxisAppCss, /--f-display:\s*var\(--font-display\)/);

const globalsCss = fs.readFileSync("app/globals.css", "utf8");
assert.match(globalsCss, /--font-sans:\s*var\(--font-body\)/);
assert.match(globalsCss, /--font-mono:\s*var\(--font-mono\)/);

// Ensure Next.js 16 proxy.ts is present and deprecated middleware.ts is absent
assert.equal(fs.existsSync("proxy.ts"), true, "proxy.ts must exist");
assert.equal(fs.existsSync("middleware.ts"), false, "middleware.ts must not exist");

console.log(
  "All security hardening checks passed (open-redirect, auth-gate, DOMPurify, typography/Jotform/proxy).",
);

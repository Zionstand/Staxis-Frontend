import DOMPurify from "isomorphic-dompurify";

const SAFE_URI_RE = /^(?:(?:https?|mailto|tel):|\/(?!\/))/i;

let hooksInstalled = false;

function ensureHooks() {
  if (hooksInstalled) return;
  hooksInstalled = true;

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("rel", "noopener noreferrer");
    }
    // Belt-and-suspenders check on href/src to strictly disallow data: (including
    // data:image/svg+xml), javascript:, vbscript:, and protocol-relative URLs.
    for (const attr of ["href", "src"]) {
      if (node.hasAttribute(attr)) {
        const val = (node.getAttribute(attr) ?? "").trim();
        if (!SAFE_URI_RE.test(val)) {
          node.removeAttribute(attr);
        }
      }
    }
  });
}

/**
 * Sanitizes broadcast HTML using DOMPurify with a strict tag/attribute policy.
 * Strips `<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`, `<form>`,
 * inline event handlers, inline `style` attributes, `javascript:`, and `data:`
 * URIs (including `data:image/svg+xml`), and enforces `rel="noopener noreferrer"`
 * on all links.
 */
export function sanitizeBroadcastHtml(html: string): string {
  if (!html) return "";
  ensureHooks();

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "a",
      "img",
      "ul",
      "ol",
      "li",
      "blockquote",
      "code",
      "pre",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "span",
      "div",
      "hr",
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "src", "alt", "title", "class"],
    FORBID_TAGS: [
      "script",
      "style",
      "iframe",
      "object",
      "embed",
      "form",
      "svg",
      "math",
    ],
    FORBID_ATTR: [
      "onerror",
      "onload",
      "onclick",
      "onmouseover",
      "onfocus",
      "style",
      "srcdoc",
    ],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: SAFE_URI_RE,
  });
}

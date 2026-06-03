// Centralised HTML sanitization for backend-provided content (Phase 12.4).
// Every `dangerouslySetInnerHTML` in the app MUST go through this helper so
// untrusted HTML (assignment instructions, instructor feedback, mixed-lesson
// text, etc.) cannot inject script tags, inline event handlers, or any other
// vector. The allow-list mirrors what our Tiptap editor produces.

import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "p", "br", "strong", "em", "u", "s", "a",
  "ul", "ol", "li",
  "h1", "h2", "h3", "h4",
  "blockquote", "code", "pre",
  "hr", "span",
];
const ALLOWED_ATTR = ["href", "target", "rel", "class"];

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // Force any link to open in a new tab safely if it has target=_blank.
    ADD_ATTR: ["target", "rel"],
    // Strip URLs that could execute (javascript:, data:, vbscript:).
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  });
}

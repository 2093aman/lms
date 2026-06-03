import * as React from "react";
import { sanitizeHtml } from "@/lib/sanitize";

interface SafeHtmlProps extends React.HTMLAttributes<HTMLDivElement> {
  html: string;
  as?: "div" | "span";
}

/**
 * Renders backend-provided HTML after running it through DOMPurify (Phase 12.4).
 * Replaces every direct use of dangerouslySetInnerHTML in the app.
 */
export function SafeHtml({ html, as = "div", ...rest }: SafeHtmlProps) {
  const clean = React.useMemo(() => sanitizeHtml(html ?? ""), [html]);
  const Tag = as as React.ElementType;
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: clean }} />;
}

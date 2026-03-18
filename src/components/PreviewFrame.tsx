import React, { useEffect, useRef } from "react";
import {
  sanitize,
  buildHtmlDocument,
  basePreviewCss,
} from "../rendering/sanitize";
import type { Vars } from "../types";

interface PreviewFrameProps {
  html: string;
  css?: string;
  vars: Vars;
  className?: string;
  viewMode?: "desktop" | "mobile";
}

export default function PreviewFrame({
  html,
  css,
  vars,
  className,
  viewMode = "desktop",
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const renderedDoc = React.useMemo(() => {
    // Replace placeholders with values
    const replaced = html.replace(
      /\{\{\s*([\w.-]+)\s*\}\}/g,
      (_, key: string) => {
        const v = vars[key];
        return v == null ? `{{${key}}}` : v;
      },
    );

    // Sanitize HTML
    const safe = sanitize(replaced);

    // Build complete document
    return buildHtmlDocument(basePreviewCss, css || "", safe);
  }, [html, css, vars]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    // Use srcDoc for cleaner implementation
    iframe.srcdoc = renderedDoc;
  }, [renderedDoc]);

  const iframeStyle: React.CSSProperties =
    viewMode === "mobile"
      ? {
          width: "100%",
          height: "100%",
          border: "none",
          borderRadius: "0",
          background: "#f6f7fb",
        }
      : {
          width: "100%",
          height: "100%",
          border: "none",
          borderRadius: "8px",
          background: "#f6f7fb",
        };

  return (
    <iframe
      ref={iframeRef}
      title="Preview"
      className={className}
      sandbox="allow-same-origin"
      style={iframeStyle}
      scrolling={viewMode === "mobile" ? "no" : "yes"}
    />
  );
}

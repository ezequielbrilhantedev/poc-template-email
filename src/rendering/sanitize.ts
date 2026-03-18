import DOMPurify from 'dompurify';

export function sanitize(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "iframe", "object", "embed"],
    FORBID_ATTR: ["onload", "onerror", "onclick", "onmouseover", "onfocus", "onblur"],
  });
}

export function buildHtmlDocument(baseCss: string, userCss: string, content: string): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${baseCss}</style>
<style>${userCss || ""}</style>
</head>
<body>
${content}
</body>
</html>`;
}

export const basePreviewCss = `
  :root { color-scheme: light; }
  html, body { margin: 0; padding: 0; background: #f6f7fb; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; }
  .page {
    max-width: 820px; margin: 24px auto; background: #fff;
    border: 1px solid #e6e8ef; border-radius: 14px;
    box-shadow: 0 10px 30px rgba(0,0,0,.06);
    overflow: hidden;
  }
  .content { padding: 28px; }
  h1,h2,h3 { margin: 0 0 12px; letter-spacing: -.02em; }
  p { margin: 0 0 12px; line-height: 1.55; color: #1f2937; }
  .muted { color: #6b7280; }
  a { color: #2563eb; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #eef2ff; color: #3730a3; font-weight: 600; font-size: 12px; }
  .row { display: flex; gap: 12px; flex-wrap: wrap; }
  .card { border: 1px solid #eef0f6; border-radius: 12px; padding: 14px; background: #fafbff; }
  .btn { display: inline-block; padding: 10px 14px; border-radius: 10px; background: #111827; color: #fff; font-weight: 700; }
`;

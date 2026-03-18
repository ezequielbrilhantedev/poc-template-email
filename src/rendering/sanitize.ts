import DOMPurify from "dompurify";

export function sanitize(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "iframe", "object", "embed"],
    FORBID_ATTR: [
      "onload",
      "onerror",
      "onclick",
      "onmouseover",
      "onfocus",
      "onblur",
    ],
  });
}

export function buildHtmlDocument(
  baseCss: string,
  userCss: string,
  content: string,
): string {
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
    max-width: 1280px; margin: 24px auto; background: #fff;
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

  @media (max-width: 600px) {
    html, body { 
      height: 100% !important; 
      margin: 0 !important; 
      padding: 0 !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      box-sizing: border-box !important;
      scrollbar-width: none !important; /* Firefox */
      -ms-overflow-style: none !important; /* IE and Edge */
    }
    *, *:before, *:after {
      box-sizing: border-box !important;
    }
    ::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      background: transparent !important;
    }
    .page { 
      width: 100% !important;
      max-width: 100% !important; 
      margin: 0 !important; 
      border-radius: 0 !important;
      min-height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
    }
    .content { 
      padding: 16px !important; 
      flex: 1 !important;
      display: flex !important;
      flex-direction: column !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    h1 { font-size: 24px !important; word-break: break-word !important; }
    h2 { font-size: 20px !important; word-break: break-word !important; }
    h3 { font-size: 18px !important; word-break: break-word !important; }
    p { font-size: 14px !important; word-break: break-word !important; }
    img { max-width: 100% !important; height: auto !important; display: block; margin: 0 auto !important; }
    table { width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; }
    .row { flex-direction: column !important; width: 100% !important; box-sizing: border-box !important; }
    .card { margin-bottom: 12px; width: 100% !important; box-sizing: border-box !important; }
    .btn, a[style*="background"] { 
      display: block !important; 
      width: calc(100% - 32px) !important; 
      text-align: center !important;
      margin: auto 16px 16px 16px !important;
      padding: 14px 24px !important;
      position: sticky !important;
      bottom: 16px !important;
      box-sizing: border-box !important;
    }
  }
`;

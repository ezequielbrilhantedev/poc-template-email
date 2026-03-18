import React, { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "dompurify";
import "./App.css";
import RichTextEditor from "../src/components/RichTextEditor";

type FieldType = "text" | "textarea" | "url" | "money" | "image" | "richtext";
type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
};

type Vars = Record<string, string>;
type FieldConfig = Record<string, FieldType>;

type DetectedFieldMeta = {
  key: string;
  fixedType: FieldType; // tipo default e/ou imposto
  allowOverride: boolean; // se false, NÃO mostra dropdown
};

// 1) Extrai placeholders do HTML ({{nome}}, {{logoUrl}}, etc.)
function extractPlaceholders(html: string): string[] {
  const re = /\{\{\s*([\w.-]+)\s*\}\}/g;
  const set = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) set.add(m[1]);
  return Array.from(set).sort();
}

// Mantive sua heurística como fallback
function inferFieldType(key: string): FieldType {
  const k = key.toLowerCase();
  if ((k.includes("logo") || k.includes("img") || k.includes("image") || k.includes("hero")) && k.includes("url")) return "image";
  if (k.includes("logo") || k.includes("img") || k.includes("image") || k.includes("hero")) return "image";
  if (k.includes("url") || k.includes("link")) return "url";
  if (k.includes("valor") || k.includes("price") || k.includes("preco")) return "money";
  if (k.includes("desc") || k.includes("texto") || k.includes("mensagem") || k.includes("subheadline")) return "richtext";
  return "text";
}

function replacePlaceholders(html: string, vars: Vars) {
  return html.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key: string) => {
    const v = vars[key];
    return v == null ? `{{${key}}}` : v;
  });
}

function sanitize(html: string) {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "iframe", "object", "embed"],
    FORBID_ATTR: ["onload", "onerror", "onclick", "onmouseover"],
  });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string); // data:image/...;base64,...
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/**
 * Detecta o CONTEXTO real do placeholder no HTML:
 * - se estiver em <img src="{{x}}"> => image, LOCKED
 * - se estiver em href => url, LOCKED
 * - se estiver em conteúdo de tag (innerHTML) => richtext (default)
 * - fallback => inferFieldType
 */
function detectFieldsFromHtml(html: string): Record<string, DetectedFieldMeta> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const re = /\{\{\s*([\w.-]+)\s*\}\}/g;
  const meta: Record<string, DetectedFieldMeta> = {};
const rank = (t: FieldType) =>
  t === "image" ? 4 :
  t === "url" ? 3 :
  t === "richtext" ? 2 :
  1;

// regra: se alguém travou (allowOverride=false), isso prevalece
const lockRank = (allowOverride: boolean) => (allowOverride ? 0 : 1);

const ensure = (key: string, fixedType: FieldType, allowOverride: boolean) => {
  const prev = meta[key];
  if (!prev) {
    meta[key] = { key, fixedType, allowOverride };
    return;
  }

  // 1) lock prevalece (false ganha de true)
  if (lockRank(allowOverride) > lockRank(prev.allowOverride)) {
    meta[key] = { key, fixedType, allowOverride };
    return;
  }

  // 2) se lock for igual, aplica prioridade por tipo (image/url > richtext > text)
  if (rank(fixedType) > rank(prev.fixedType)) {
    meta[key] = { key, fixedType, allowOverride };
    return;
  }

  // 3) se empatar, mantém o mais restritivo (lock) e o tipo anterior
  if (rank(fixedType) === rank(prev.fixedType)) {
    meta[key] = { key, fixedType: prev.fixedType, allowOverride: prev.allowOverride && allowOverride };
  }
};


  const allEls = Array.from(doc.querySelectorAll("*"));

  // 1) Atributos: img src => image locked; href => url locked
  for (const el of allEls) {
    const tag = el.tagName.toLowerCase();

    for (const attr of Array.from(el.attributes)) {
      const attrName = attr.name.toLowerCase();
      const val = attr.value;

      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(val)) !== null) {
        const key = m[1];

        if (tag === "img" && (attrName === "src" || attrName === "srcset")) {
          ensure(key, "image", false);
        } else if (attrName === "href" || (tag === "a" && attrName === "href")) {
          ensure(key, "url", false);
        } else {
          // atributos em geral: texto simples
          ensure(key, "text", false);
        }
      }
    }
  }

  // 2) Conteúdo de texto/HTML interno => richtext por default (se não for image/url)
  for (const el of allEls) {
    const tag = el.tagName.toLowerCase();
    if (tag === "script" || tag === "style") continue;

    const inner = el.innerHTML;
    re.lastIndex = 0;

    let m: RegExpExecArray | null;
    while ((m = re.exec(inner)) !== null) {
      const key = m[1];

      // se já travou como image/url, não mexe
      if (meta[key]?.fixedType === "image" || meta[key]?.fixedType === "url") continue;

      // default: richtext (mas allowOverride true, se você quiser permitir "text")
      ensure(key, "richtext", false);
    }
  }

  // 3) Fallback: qualquer placeholder não detectado acima
  const allPlaceholders = extractPlaceholders(html);
  for (const key of allPlaceholders) {
    if (!meta[key]) {
      ensure(key, inferFieldType(key), true);
    }
  }

  return meta;
}

const basePreviewCss = `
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

const templateMarketingCard = {
  id: "template-x",
  name: "Template X (Card de Atualização)",
  html: `<!-- TEMPLATE X -->
<div class="page">
  <div class="content">

    <div style="display:flex; align-items:center; gap:12px; margin-bottom: 10px;">
      <img src="{{logoUrl}}" alt="Logo" style="height:48px; width:auto; display:block;" />
      <span class="badge">{{badge}}</span>
    </div>

    <h1>{{headline}}</h1>
    <!-- RECOMENDADO: trocar p por div se for richtext -->
    <div class="muted">{{subheadline}}</div>

    <div class="row" style="margin-top: 14px;">
      <div class="card" style="flex:1; min-width: 240px;">
        <h3>Status</h3>
        <p>{{status}}</p>
      </div>
      <div class="card" style="flex:1; min-width: 240px;">
        <h3>Valor</h3>
        <p>R$ {{valor}}</p>
      </div>
    </div>

    <p style="margin-top: 16px;">
      <a class="btn" href="{{ctaLink}}">{{ctaText}}</a>
    </p>

    <div class="muted" style="margin-top: 18px; font-size: 12px;">
      {{footer}}
    </div>
  </div>
</div>
`,
  css: `
.page { border-top: 6px solid #111827; }
.btn { background: #0f172a; }
`,
} as const;

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [fieldConfig, setFieldConfig] = useState<FieldConfig>({});

  // Templates (por enquanto 1)
  const [templateId, setTemplateId] = useState(templateMarketingCard.id);
  const template = templateMarketingCard; // MVP

  const [html, setHtml] = useState(template.html);
  const [css, setCss] = useState(template.css);

  // Detecta placeholders do HTML atual
  const placeholderKeys = useMemo(() => extractPlaceholders(html), [html]);

  // NOVO: detecta contexto real dos placeholders
  const fieldMetaMap = useMemo(() => detectFieldsFromHtml(html), [html]);

  // Campo defs (agora vindo do detector)
  const fields: FieldDef[] = useMemo(() => {
    return placeholderKeys.map((key) => ({
      key,
      label: key,
      type: fieldMetaMap[key]?.fixedType ?? inferFieldType(key),
    }));
  }, [placeholderKeys, fieldMetaMap]);

  // Valores preenchidos (usuário final)
  const [vars, setVars] = useState<Vars>({
    badge: "Pré-visualização",
    headline: "Olá, user",
    subheadline: "Seu pedido #84519 foi atualizado.",
    status: "Aprovado",
    valor: "249,90",
    ctaText: "Ver detalhes",
    ctaLink: "https://exemplo.com/pedidos/84519",
    footer: "Se você não reconhece esta ação, ignore esta mensagem.",
    logoUrl: "", // upload
  });

  const setVar = (k: string, v: string) => setVars((p) => ({ ...p, [k]: v }));

  // Upload: por padrão ObjectURL (leve). Se quiser Base64, toggle.
  const [imageMode, setImageMode] = useState<"objectUrl" | "base64">("objectUrl");
  const lastObjectUrlRef = useRef<string | null>(null);

  async function onPickImage(key: string, file: File | null) {
    if (!file) return;

    if (imageMode === "objectUrl") {
      if (lastObjectUrlRef.current) URL.revokeObjectURL(lastObjectUrlRef.current);
      const objectUrl = URL.createObjectURL(file);
      lastObjectUrlRef.current = objectUrl;
      setVar(key, objectUrl);
      return;
    }

    const b64 = await fileToBase64(file);
    setVar(key, b64);
  }

  useEffect(() => {
    return () => {
      if (lastObjectUrlRef.current) URL.revokeObjectURL(lastObjectUrlRef.current);
    };
  }, []);

  // Gera documento final do iframe
  const renderedDoc = useMemo(() => {
    const replaced = replacePlaceholders(html, vars);
    const safe = sanitize(replaced);

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${basePreviewCss}</style>
<style>${css || ""}</style>
</head>
<body>
${safe}
</body>
</html>`;
  }, [html, css, vars]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;

    doc.open();
    doc.write(renderedDoc);
    doc.close();
  }, [renderedDoc]);

  function exportHtml() {
    const blob = new Blob([renderedDoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `template-${templateId}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportValues() {
    const blob = new Blob([JSON.stringify(vars, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `valores-${templateId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Quando HTML muda: garante vars + aplica tipos default/lockados
  useEffect(() => {
    setVars((prev) => {
      const next = { ...prev };
      for (const k of placeholderKeys) if (next[k] == null) next[k] = "";
      return next;
    });

    setFieldConfig((prev) => {
      const next = { ...prev };

      for (const k of placeholderKeys) {
        const meta = fieldMetaMap[k];
        const fixed = meta?.fixedType ?? inferFieldType(k);
        const locked = meta ? meta.allowOverride === false : false;

        if (locked) {
          // força o tipo travado: img/href etc.
          next[k] = fixed;
        } else if (next[k] == null) {
          // default: richtext quando for conteúdo de texto
          next[k] = fixed;
        }
      }

      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeholderKeys.join("|"), JSON.stringify(fieldMetaMap)]);

  return (
    <div className="grid">
      <section className="panel">
        <header className="panelHeader">
          <div className="title">Marketing Template Runner</div>
          <div className="subtitle">Selecione o template e preencha os campos detectados</div>
        </header>

        <div className="panelBody">
          <div className="rowTop">
            <label className="topField">
              Template
              <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} disabled>
                <option value={templateMarketingCard.id}>{templateMarketingCard.name}</option>
              </select>
            </label>

            <label className="topField">
              Imagem
              <select value={imageMode} onChange={(e) => setImageMode(e.target.value as any)}>
                <option value="objectUrl">Preview leve (Object URL)</option>
                <option value="base64">Incorporar (Base64)</option>
              </select>
            </label>

            <div className="topActions">
              <button className="btn2" onClick={exportValues}>Exportar valores (JSON)</button>
              <button className="btn1" onClick={exportHtml}>Exportar HTML</button>
            </div>
          </div>

          <div className="field">
            <div className="label">Campos detectados (placeholders)</div>

            <div className="vars">
              {fields.map((f) => {
                const meta = fieldMetaMap[f.key];
                const locked = meta ? meta.allowOverride === false : false;
                const fixedType = meta?.fixedType ?? f.type;

                // se travado, usa fixedType; se não, usa config (com fallback no fixedType)
                const type = locked ? fixedType : (fieldConfig[f.key] ?? fixedType);

                const setType = (newType: FieldType) => setFieldConfig((p) => ({ ...p, [f.key]: newType }));

                return (
                  <div key={f.key} className="fieldRow">
                    <div className="fieldRowHeader">
                      <div className="fieldRowTitle">
                        {f.label} ({"{{" + f.key + "}}"})
                      </div>

                      {locked ? (
                        <span className="lockedPill">
                          {type === "image" ? "Imagem" : type === "url" ? "URL" : type}
                        </span>
                      ) : (
                        <select value={type} onChange={(e) => setType(e.target.value as FieldType)}>
                          <option value="text">Texto</option>
                          <option value="richtext">Rich text</option>
                          <option value="url">URL</option>
                          <option value="money">Dinheiro</option>
                          <option value="image">Imagem</option>
                        </select>
                      )}
                    </div>

                    {type === "image" ? (
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onPickImage(f.key, e.target.files?.[0] ?? null)}
                      />
                    ) : type === "richtext" ? (
                      <RichTextEditor
                        valueHtml={vars[f.key] ?? ""}
                        onChangeHtml={(html) => setVar(f.key, html)}
                      />
                    ) : (
                      <input
                        value={vars[f.key] ?? ""}
                        onChange={(e) => setVar(f.key, e.target.value)}
                        inputMode={type === "money" ? "decimal" : "text"}
                        placeholder={type === "url" ? "https://..." : ""}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <details>
            <summary style={{ cursor: "pointer", fontWeight: 700 }}>Editar HTML/CSS do template (MVP)</summary>

            <div className="field" style={{ marginTop: 12 }}>
              <div className="label">HTML</div>
              <textarea value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} />
            </div>

            <div className="field">
              <div className="label">CSS</div>
              <textarea value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} style={{ minHeight: 140 }} />
            </div>
          </details>
        </div>
      </section>

      <section className="panel">
        <header className="panelHeader">
          <div className="title">Pré-visualização</div>
          <div className="subtitle">Render isolado em iframe</div>
        </header>

        <div className="panelBody">
          <iframe ref={iframeRef} title="Preview" className="preview" sandbox="allow-same-origin" />
        </div>
      </section>
    </div>
  );
}

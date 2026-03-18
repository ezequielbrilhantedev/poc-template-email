import type { PlaceholderSpec, Vars, DetectedFieldMeta, FieldType } from '../types';

export function extractPlaceholders(html: string): string[] {
  const re = /\{\{\s*([\w.-]+)\s*\}\}/g;
  const set = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) set.add(m[1]);
  return Array.from(set).sort();
}

export function inferFieldType(key: string): FieldType {
  const k = key.toLowerCase();
  if ((k.includes("logo") || k.includes("img") || k.includes("image") || k.includes("hero")) && k.includes("url")) return "image";
  if (k.includes("logo") || k.includes("img") || k.includes("image") || k.includes("hero")) return "image";
  if (k.includes("url") || k.includes("link")) return "url";
  if (k.includes("valor") || k.includes("price") || k.includes("preco")) return "number";
  if (k.includes("desc") || k.includes("texto") || k.includes("mensagem") || k.includes("subheadline")) return "richtext";
  return "text";
}

export function replacePlaceholders(html: string, vars: Vars): string {
  return html.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key: string) => {
    const v = vars[key];
    return v == null ? `{{${key}}}` : v;
  });
}

export function detectFieldsFromHtml(html: string): Record<string, DetectedFieldMeta> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const re = /\{\{\s*([\w.-]+)\s*\}\}/g;
  const meta: Record<string, DetectedFieldMeta> = {};

  const rank = (t: FieldType) =>
    t === "image" ? 4 :
    t === "url" ? 3 :
    t === "richtext" ? 2 :
    1;

  const lockRank = (allowOverride: boolean) => (allowOverride ? 0 : 1);

  const ensure = (key: string, fixedType: FieldType, allowOverride: boolean) => {
    const prev = meta[key];
    if (!prev) {
      meta[key] = { key, fixedType, allowOverride };
      return;
    }

    if (lockRank(allowOverride) > lockRank(prev.allowOverride)) {
      meta[key] = { key, fixedType, allowOverride };
      return;
    }

    if (rank(fixedType) > rank(prev.fixedType)) {
      meta[key] = { key, fixedType, allowOverride };
      return;
    }

    if (rank(fixedType) === rank(prev.fixedType)) {
      meta[key] = { key, fixedType: prev.fixedType, allowOverride: prev.allowOverride && allowOverride };
    }
  };

  const allEls = Array.from(doc.querySelectorAll("*"));

  // Attributes detection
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
          ensure(key, "text", false);
        }
      }
    }
  }

  // Content detection
  for (const el of allEls) {
    const tag = el.tagName.toLowerCase();
    if (tag === "script" || tag === "style") continue;

    const inner = el.innerHTML;
    re.lastIndex = 0;

    let m: RegExpExecArray | null;
    while ((m = re.exec(inner)) !== null) {
      const key = m[1];

      if (meta[key]?.fixedType === "image" || meta[key]?.fixedType === "url") continue;

      ensure(key, "richtext", false);
    }
  }

  // Fallback
  const allPlaceholders = extractPlaceholders(html);
  for (const key of allPlaceholders) {
    if (!meta[key]) {
      ensure(key, inferFieldType(key), true);
    }
  }

  return meta;
}

export function generatePlaceholderSpecs(html: string): PlaceholderSpec[] {
  const placeholders = extractPlaceholders(html);
  const fieldMeta = detectFieldsFromHtml(html);

  return placeholders.map(key => {
    const meta = fieldMeta[key];
    const type = meta?.fixedType ?? inferFieldType(key);
    
    return {
      key,
      label: key,
      type,
      required: false,
      defaultValue: "",
      allowHtml: type === "richtext"
    };
  });
}

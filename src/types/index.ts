export type FieldType = "text" | "textarea" | "url" | "image" | "number" | "richtext";

export interface PlaceholderSpec {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  defaultValue?: string;
  constraints?: {
    maxLength?: number;
    pattern?: string;
  };
  allowHtml?: boolean;
}

export interface Template {
  id: string;
  name: string;
  html: string;
  css?: string;
  placeholders: PlaceholderSpec[];
  version: number;
  createdAt: string;
  updatedAt: string;
  published: boolean;
}

export type Vars = Record<string, string>;

export type UserRole = "internal" | "final";

export interface DetectedFieldMeta {
  key: string;
  fixedType: FieldType;
  allowOverride: boolean;
}

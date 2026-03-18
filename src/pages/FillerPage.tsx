import { useState } from "react";
import { useUserRole } from "../contexts/UserRoleContext";
import { TemplateStorage } from "../services/templateStorage";
import DualPreview from "../components/DualPreview";
import RichTextEditor from "../components/RichTextEditor";
import { sanitize, buildHtmlDocument } from "../rendering/sanitize";
import type { Vars } from "../types";

export default function FillerPage() {
  const { role } = useUserRole();

  const [templates] = useState(() => TemplateStorage.getPublishedTemplates());
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [formValues, setFormValues] = useState<Vars>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  // Initialize form values when template changes
  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const template = templates.find((t) => t.id === templateId);

    if (template) {
      const initialValues: Vars = {};
      template.placeholders.forEach((spec) => {
        initialValues[spec.key] = spec.defaultValue || "";
      });
      setFormValues(initialValues);
      setErrors({});
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    if (!selectedTemplate) return false;

    const newErrors: Record<string, string> = {};

    selectedTemplate.placeholders.forEach((spec) => {
      const value = formValues[spec.key] || "";

      if (spec.required && !value.trim()) {
        newErrors[spec.key] = "Campo obrigatório";
      }

      if (spec.type === "url" && value && !isValidUrl(value)) {
        newErrors[spec.key] = "URL inválida";
      }

      if (
        spec.constraints?.maxLength &&
        value.length > spec.constraints.maxLength
      ) {
        newErrors[spec.key] =
          `Máximo de ${spec.constraints.maxLength} caracteres`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };

  // Handle form field changes
  const handleFieldChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));

    // Clear error for this field
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  // Handle image upload
  const handleImageUpload = async (key: string, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    handleFieldChange(key, objectUrl);
  };

  // Export HTML
  const exportHtml = () => {
    if (!validateForm() || !selectedTemplate) return;

    const replaced = selectedTemplate.html.replace(
      /\{\{\s*([\w.-]+)\s*\}\}/g,
      (_, key: string) => {
        const v = formValues[key];
        return v != null ? v : `{{${key}}}`;
      },
    );

    const safe = sanitize(replaced);
    const finalHtml = buildHtmlDocument("", selectedTemplate.css || "", safe);

    const blob = new Blob([finalHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedTemplate.name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_filled.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Copy HTML to clipboard
  const copyHtmlToClipboard = async () => {
    if (!validateForm() || !selectedTemplate) return;

    const replaced = selectedTemplate.html.replace(
      /\{\{\s*([\w.-]+)\s*\}\}/g,
      (_, key: string) => {
        const v = formValues[key];
        return v != null ? v : `{{${key}}}`;
      },
    );

    const safe = sanitize(replaced);
    const finalHtml = buildHtmlDocument("", selectedTemplate.css || "", safe);

    try {
      await navigator.clipboard.writeText(finalHtml);
      alert("HTML copiado para a área de transferência!");
    } catch {
      alert("Erro ao copiar HTML");
    }
  };

  // Export form values as JSON
  const exportValues = () => {
    if (!selectedTemplate) return;

    const blob = new Blob([JSON.stringify(formValues, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedTemplate.name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_values.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (role !== "final") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Acesso Negado</h2>
        <p>Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
        height: "100vh",
        padding: "20px",
      }}
    >
      {/* Left Panel - Form */}
      <section
        style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "20px",
          overflow: "auto",
        }}
      >
        <header style={{ marginBottom: "20px" }}>
          <h1>Template Filler</h1>
          <p style={{ color: "#6b7280" }}>
            Selecione um template e preencha os campos
          </p>
        </header>

        {/* Template Selection */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}
          >
            Selecione um Template:
          </label>
          <select
            value={selectedTemplateId}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
            }}
          >
            <option value="">-- Selecione um template --</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>

        {selectedTemplate && (
          <>
            {/* Template Info */}
            <div
              style={{
                marginBottom: "20px",
                padding: "12px",
                background: "#f3f4f6",
                borderRadius: "6px",
              }}
            >
              <h3 style={{ margin: "0 0 8px 0" }}>{selectedTemplate.name}</h3>
              <p style={{ margin: 0, fontSize: "14px", color: "#6b7280" }}>
                Versão {selectedTemplate.version} •{" "}
                {selectedTemplate.placeholders.length} campos
              </p>
            </div>

            {/* Form Fields */}
            <div style={{ marginBottom: "20px" }}>
              {selectedTemplate.placeholders.map((spec) => (
                <div key={spec.key} style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "600",
                    }}
                  >
                    {spec.label}
                    {spec.required && (
                      <span style={{ color: "#dc2626" }}> *</span>
                    )}
                  </label>

                  {spec.type === "image" ? (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(spec.key, file);
                        }}
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "6px",
                        }}
                      />
                      {formValues[spec.key] && (
                        <div style={{ marginTop: "8px" }}>
                          <img
                            src={formValues[spec.key]}
                            alt="Preview"
                            style={{
                              maxWidth: "200px",
                              maxHeight: "100px",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : spec.type === "richtext" ? (
                    <RichTextEditor
                      valueHtml={formValues[spec.key] || ""}
                      onChangeHtml={(html) => handleFieldChange(spec.key, html)}
                    />
                  ) : (
                    <input
                      type={
                        spec.type === "url"
                          ? "url"
                          : spec.type === "number"
                            ? "number"
                            : "text"
                      }
                      value={formValues[spec.key] || ""}
                      onChange={(e) =>
                        handleFieldChange(spec.key, e.target.value)
                      }
                      placeholder={spec.type === "url" ? "https://..." : ""}
                      maxLength={spec.constraints?.maxLength}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: errors[spec.key]
                          ? "1px solid #dc2626"
                          : "1px solid #d1d5db",
                        borderRadius: "6px",
                      }}
                    />
                  )}

                  {errors[spec.key] && (
                    <div
                      style={{
                        color: "#dc2626",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {errors[spec.key]}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <button
                onClick={exportHtml}
                style={{
                  padding: "12px 20px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Exportar HTML Final
              </button>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={copyHtmlToClipboard}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Copiar HTML
                </button>

                <button
                  onClick={exportValues}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Exportar Valores (JSON)
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Right Panel - Preview */}
      <section
        style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <header style={{ marginBottom: "20px" }}>
          <h2>Pré-visualização</h2>
          <p style={{ color: "#6b7280" }}>
            {selectedTemplate
              ? "Visualização em tempo real do template"
              : "Selecione um template para visualizar"}
          </p>
        </header>

        {selectedTemplate ? (
          <div
            style={{
              flex: 1,
              overflow: "hidden",
            }}
          >
            <DualPreview
              html={selectedTemplate.html}
              css={selectedTemplate.css}
              vars={formValues}
            />
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px dashed #d1d5db",
              borderRadius: "8px",
              color: "#6b7280",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <p>Selecione um template para começar</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

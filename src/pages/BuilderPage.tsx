import { useState, useMemo } from "react";
import { useUserRole } from "../contexts/UserRoleContext";
import { TemplateStorage, defaultTemplate } from "../services/templateStorage";
import {
  generatePlaceholderSpecs,
  detectFieldsFromHtml,
} from "../rendering/placeholder";
import DualPreview from "../components/DualPreview";
import RichTextEditor from "../components/RichTextEditor";
import CollapsibleSection from "../components/CollapsibleSection";
import type { Template, Vars } from "../types";

export default function BuilderPage() {
  const { role } = useUserRole();

  const [templates, setTemplates] = useState<Template[]>(() => {
    const stored = TemplateStorage.getAllTemplates();
    if (stored.length === 0) {
      TemplateStorage.saveTemplate(defaultTemplate);
      return [defaultTemplate];
    }
    return stored;
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    defaultTemplate.id,
  );
  const [html, setHtml] = useState<string>(defaultTemplate.html);
  const [css, setCss] = useState<string>(defaultTemplate.css || "");
  const [templateName, setTemplateName] = useState<string>(
    defaultTemplate.name,
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    defaultTemplate.published,
  );
  const [showNewTemplateModal, setShowNewTemplateModal] =
    useState<boolean>(false);

  const selectedTemplate =
    templates.find((t) => t.id === selectedTemplateId) || defaultTemplate;

  // Auto-detect placeholders and their specs
  const placeholderSpecs = useMemo(
    () => generatePlaceholderSpecs(html),
    [html],
  );
  const fieldMetaMap = useMemo(() => detectFieldsFromHtml(html), [html]);

  // Form values for preview
  const [previewVars, setPreviewVars] = useState<Vars>(() => {
    const vars: Vars = {};
    placeholderSpecs.forEach((spec) => {
      vars[spec.key] = spec.defaultValue || "";
    });
    return vars;
  });

  const setPreviewVar = (key: string, value: string) => {
    setPreviewVars((prev) => ({ ...prev, [key]: value }));
  };

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setSelectedTemplateId(templateId);
      setHtml(template.html);
      setCss(template.css || "");
      setTemplateName(template.name);
      setIsPublished(template.published);

      // Reset preview vars
      const vars: Vars = {};
      template.placeholders.forEach((spec) => {
        vars[spec.key] = spec.defaultValue || "";
      });
      setPreviewVars(vars);
    }
  };

  // Save template
  const handleSave = () => {
    const updatedTemplate: Template = {
      ...selectedTemplate,
      name: templateName,
      html,
      css,
      placeholders: placeholderSpecs,
      published: isPublished,
      version: selectedTemplate.version + 1,
    };

    TemplateStorage.saveTemplate(updatedTemplate);
    setTemplates((prev) =>
      prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t)),
    );
  };

  // Create new template
  const handleCreateNew = (
    templateType: "blank" | "marketing" | "newsletter" | "notification",
  ) => {
    const newId = `template_${Date.now()}`;

    let newTemplate: Template;

    switch (templateType) {
      case "marketing":
        newTemplate = {
          id: newId,
          name: "Template Marketing",
          html: `<!-- MARKETING TEMPLATE -->
<div class="page">
  <div class="content">
    <div style="text-align: center; margin-bottom: 30px;">
      <img src="{{logoUrl}}" alt="Logo" style="height: 60px; margin-bottom: 20px;" />
      <h1 style="color: #1f2937; margin-bottom: 16px;">{{titulo}}</h1>
      <p style="color: #6b7280; font-size: 18px; margin-bottom: 30px;">{{subtitulo}}</p>
    </div>
    
    <div style="background: #f9fafb; padding: 30px; border-radius: 12px; margin-bottom: 30px;">
      <h2 style="color: #374151; margin-bottom: 16px;">{{ofertaTitulo}}</h2>
      <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">{{ofertaDescricao}}</p>
      <div style="text-align: center;">
        <a href="{{ctaLink}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">
          {{ctaTexto}}
        </a>
      </div>
    </div>
    
    <div style="text-align: center; color: #9ca3af; font-size: 14px;">
      <p>{{footer}}</p>
    </div>
  </div>
</div>`,
          css: `.page { max-width: 600px; margin: 0 auto; background: white; font-family: Arial, sans-serif; }
.content { padding: 40px 20px; }
h1, h2 { margin: 0; }
a:hover { opacity: 0.9; }`,
          placeholders: [
            {
              key: "logoUrl",
              label: "URL do Logo",
              type: "image",
              required: false,
              defaultValue: "",
            },
            {
              key: "titulo",
              label: "Título Principal",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "subtitulo",
              label: "Subtítulo",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "ofertaTitulo",
              label: "Título da Oferta",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "ofertaDescricao",
              label: "Descrição da Oferta",
              type: "richtext",
              required: true,
              defaultValue: "",
            },
            {
              key: "ctaTexto",
              label: "Texto do Botão",
              type: "text",
              required: true,
              defaultValue: "Saiba Mais",
            },
            {
              key: "ctaLink",
              label: "Link do Botão",
              type: "url",
              required: true,
              defaultValue: "",
            },
            {
              key: "footer",
              label: "Rodapé",
              type: "text",
              required: false,
              defaultValue: "",
            },
          ],
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          published: false,
        };
        break;

      case "newsletter":
        newTemplate = {
          id: newId,
          name: "Template Newsletter",
          html: `<!-- NEWSLETTER TEMPLATE -->
<div class="page">
  <div class="header">
    <img src="{{logoUrl}}" alt="Logo" style="height: 50px;" />
    <h1>{{newsletterTitulo}}</h1>
    <p style="color: #6b7280;">{{data}}</p>
  </div>
  
  <div class="content">
    <!-- Artigo Principal -->
    <article style="margin-bottom: 40px;">
      <h2>{{artigoTitulo}}</h2>
      <p style="color: #4b5563; line-height: 1.6;">{{artigoConteudo}}</p>
      <a href="{{artigoLink}}" style="color: #3b82f6; text-decoration: none;">Leia mais →</a>
    </article>
    
    <!-- Seções -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
        <h3>{{secao1Titulo}}</h3>
        <p style="color: #6b7280;">{{secao1Conteudo}}</p>
      </div>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
        <h3>{{secao2Titulo}}</h3>
        <p style="color: #6b7280;">{{secao2Conteudo}}</p>
      </div>
    </div>
  </div>
  
  <div class="footer" style="text-align: center; padding: 20px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 14px;">
    <p>{{assinatura}}</p>
    <p>{{empresa}}</p>
  </div>
</div>`,
          css: `.page { max-width: 650px; margin: 0 auto; background: white; font-family: Georgia, serif; }
.header { text-align: center; padding: 40px 20px 20px; }
.content { padding: 0 20px 20px; }
article { border-bottom: 1px solid #e5e7eb; padding-bottom: 30px; }
h1, h2, h3 { color: #1f2937; }
a { color: #3b82f6; }`,
          placeholders: [
            {
              key: "logoUrl",
              label: "URL do Logo",
              type: "image",
              required: false,
              defaultValue: "",
            },
            {
              key: "newsletterTitulo",
              label: "Título da Newsletter",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "data",
              label: "Data",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "artigoTitulo",
              label: "Título do Artigo",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "artigoConteudo",
              label: "Conteúdo do Artigo",
              type: "richtext",
              required: true,
              defaultValue: "",
            },
            {
              key: "artigoLink",
              label: "Link do Artigo",
              type: "url",
              required: false,
              defaultValue: "",
            },
            {
              key: "secao1Titulo",
              label: "Título Seção 1",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "secao1Conteudo",
              label: "Conteúdo Seção 1",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "secao2Titulo",
              label: "Título Seção 2",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "secao2Conteudo",
              label: "Conteúdo Seção 2",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "assinatura",
              label: "Assinatura",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "empresa",
              label: "Empresa",
              type: "text",
              required: false,
              defaultValue: "",
            },
          ],
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          published: false,
        };
        break;

      case "notification":
        newTemplate = {
          id: newId,
          name: "Template Notificação",
          html: `<!-- NOTIFICATION TEMPLATE -->
<div class="page">
  <div class="content">
    <div style="text-align: center; margin-bottom: 30px;">
      <div style="width: 60px; height: 60px; background: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
        <span style="color: white; font-size: 24px;">✓</span>
      </div>
      <h1 style="color: #1f2937; margin-bottom: 16px;">{{titulo}}</h1>
    </div>
    
    <div style="background: #f9fafb; padding: 25px; border-radius: 12px; margin-bottom: 25px;">
      <h2 style="color: #374151; margin-bottom: 12px;">{{subtitulo}}</h2>
      <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">{{mensagem}}</p>
      
      {{#detalhes}}
      <div style="background: white; padding: 15px; border-left: 4px solid #3b82f6; margin-bottom: 15px;">
        <strong>Detalhes:</strong><br>
        {{detalhes}}
      </div>
      {{/detalhes}}
    </div>
    
    <div style="text-align: center;">
      <a href="{{actionLink}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-bottom: 20px;">
        {{actionText}}
      </a>
      <p style="color: #9ca3af; font-size: 14px;">
        Ou <a href="{{cancelLink}}" style="color: #6b7280;">{{cancelText}}</a>
      </p>
    </div>
    
    <div style="text-align: center; color: #9ca3af; font-size: 12px; margin-top: 30px;">
      <p>{{footer}}</p>
    </div>
  </div>
</div>`,
          css: `.page { max-width: 500px; margin: 0 auto; background: white; font-family: Arial, sans-serif; }
.content { padding: 40px 20px; }
h1, h2 { margin: 0; }
a:hover { opacity: 0.9; }`,
          placeholders: [
            {
              key: "titulo",
              label: "Título da Notificação",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "subtitulo",
              label: "Subtítulo",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "mensagem",
              label: "Mensagem Principal",
              type: "richtext",
              required: true,
              defaultValue: "",
            },
            {
              key: "detalhes",
              label: "Detalhes Adicionais",
              type: "text",
              required: false,
              defaultValue: "",
            },
            {
              key: "actionText",
              label: "Texto do Botão Principal",
              type: "text",
              required: true,
              defaultValue: "Ver Detalhes",
            },
            {
              key: "actionLink",
              label: "Link do Botão Principal",
              type: "url",
              required: true,
              defaultValue: "",
            },
            {
              key: "cancelText",
              label: "Texto do Link Secundário",
              type: "text",
              required: false,
              defaultValue: "Ignorar",
            },
            {
              key: "cancelLink",
              label: "Link Secundário",
              type: "url",
              required: false,
              defaultValue: "",
            },
            {
              key: "footer",
              label: "Rodapé",
              type: "text",
              required: false,
              defaultValue: "",
            },
          ],
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          published: false,
        };
        break;

      default: // blank
        newTemplate = {
          id: newId,
          name: "Novo Template em Branco",
          html: '<div class="page"><div class="content"><h1>{{titulo}}</h1><p>{{conteudo}}</p></div></div>',
          css: `.page { max-width: 600px; margin: 0 auto; background: white; padding: 40px 20px; font-family: Arial, sans-serif; }
.content { line-height: 1.6; }
h1 { color: #1f2937; margin-bottom: 20px; }`,
          placeholders: [
            {
              key: "titulo",
              label: "Título",
              type: "text",
              required: true,
              defaultValue: "",
            },
            {
              key: "conteudo",
              label: "Conteúdo",
              type: "richtext",
              required: false,
              defaultValue: "",
            },
          ],
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          published: false,
        };
    }

    TemplateStorage.saveTemplate(newTemplate);
    setTemplates((prev) => [...prev, newTemplate]);
    handleTemplateSelect(newId);
    setShowNewTemplateModal(false);
  };

  // Delete template
  const handleDelete = (templateId: string) => {
    if (confirm("Tem certeza que deseja excluir este template?")) {
      TemplateStorage.deleteTemplate(templateId);
      setTemplates((prev) => prev.filter((t) => t.id !== templateId));

      if (selectedTemplateId === templateId && templates.length > 1) {
        handleTemplateSelect(
          templates.find((t) => t.id !== templateId)?.id || defaultTemplate.id,
        );
      }
    }
  };

  // File upload for images
  const handleImageUpload = async (key: string, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setPreviewVar(key, objectUrl);
  };

  if (role !== "internal") {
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
        gridTemplateColumns: "40% 60%",
        gap: "20px",
        height: "100vh",
        padding: "20px",
      }}
    >
      {/* Left Panel - Configuration & Form */}
      <section
        style={{
          overflow: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "0",
        }}
      >
        <CollapsibleSection
          title="⚙️ Configuração do Template"
          defaultOpen={true}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              maxHeight: "60vh",
              overflowY: "auto",
              paddingRight: "8px",
            }}
          >
            {/* Template Selection */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                Template:
              </label>
              <div
                style={{ display: "flex", gap: "10px", marginBottom: "10px" }}
              >
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "8px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                  }}
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} {template.published ? "✓" : "(rascunho)"}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowNewTemplateModal(true)}
                  style={{
                    padding: "8px 16px",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Novo Template
                </button>
                <button
                  onClick={() => handleDelete(selectedTemplateId)}
                  style={{
                    padding: "8px 16px",
                    background: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                  disabled={templates.length <= 1}
                >
                  Excluir
                </button>
              </div>
            </div>

            {/* Template Info */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                Nome do Template:
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                Publicado (disponível para usuários finais)
              </label>
            </div>

            {/* HTML Editor */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                HTML:
              </label>
              <textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                spellCheck={false}
                style={{
                  width: "100%",
                  height: "200px",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                }}
              />
            </div>

            {/* CSS Editor */}
            <div style={{ marginBottom: "20px" }}>
              {/* <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                }}
              >
                CSS (opcional):
              </label>
              <textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                spellCheck={false}
                style={{
                  width: "100%",
                  height: "140px",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                }}
              /> */}
            </div>

            {/* Detected Placeholders */}
            <div style={{ marginBottom: "20px" }}>
              <h3>Placeholders Detectados:</h3>
              <div
                style={{
                  background: "#f3f4f6",
                  padding: "12px",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              >
                {placeholderSpecs.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>
                    Nenhum placeholder encontrado. Use o formato {"{{chave}"} no
                    HTML.
                  </p>
                ) : (
                  placeholderSpecs.map((spec) => (
                    <div key={spec.key} style={{ marginBottom: "4px" }}>
                      <strong>{spec.key}</strong> ({spec.type}){" "}
                      {spec.required && " *"}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleSave}
                style={{
                  padding: "10px 20px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Salvar Template
              </button>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="📝 Valores de Preview" defaultOpen={true}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              maxHeight: "60vh",
              overflowY: "auto",
              paddingRight: "8px",
            }}
          >
            {placeholderSpecs.map((spec) => {
              const meta = fieldMetaMap[spec.key];
              const locked = meta ? meta.allowOverride === false : false;
              const type = locked ? (meta?.fixedType ?? spec.type) : spec.type;

              return (
                <div key={spec.key} style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "600",
                    }}
                  >
                    {spec.label}{" "}
                    {spec.required && (
                      <span style={{ color: "#dc2626" }}>*</span>
                    )}
                    {locked && (
                      <span
                        style={{
                          color: "#6b7280",
                          fontSize: "12px",
                          marginLeft: "8px",
                        }}
                      >
                        (travado)
                      </span>
                    )}
                  </label>

                  {type === "image" ? (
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
                  ) : type === "richtext" ? (
                    <RichTextEditor
                      valueHtml={previewVars[spec.key] || ""}
                      onChangeHtml={(html) => setPreviewVar(spec.key, html)}
                    />
                  ) : (
                    <input
                      type={
                        type === "url"
                          ? "url"
                          : type === "number"
                            ? "number"
                            : "text"
                      }
                      value={previewVars[spec.key] || ""}
                      onChange={(e) => setPreviewVar(spec.key, e.target.value)}
                      placeholder={type === "url" ? "https://..." : ""}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CollapsibleSection>
      </section>

      {/* Right Panel - Preview Only */}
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
            Visualize como o template aparecerá nos dispositivos
          </p>
        </header>

        <div
          style={{
            flex: 1,
            overflow: "hidden",
          }}
        >
          <DualPreview html={html} css={css} vars={previewVars} />
        </div>
      </section>

      {/* New Template Modal */}
      {showNewTemplateModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "12px",
              padding: "32px",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "80vh",
              overflow: "auto",
            }}
          >
            <h2 style={{ margin: "0 0 24px 0", color: "#1f2937" }}>
              Criar Novo Template
            </h2>
            <p
              style={{
                margin: "0 0 24px 0",
                color: "#6b7280",
                lineHeight: "1.5",
              }}
            >
              Escolha um tipo de template para começar. Cada template vem com
              placeholders pré-configurados e estilos adequados para o seu
              propósito.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              {/* Blank Template */}
              <button
                onClick={() => handleCreateNew("blank")}
                style={{
                  padding: "20px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "#3b82f6";
                  e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.background = "white";
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>📄</div>
                <h3 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                  Template em Branco
                </h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#6b7280" }}>
                  Comece do zero com um template limpo e básico
                </p>
              </button>

              {/* Marketing Template */}
              <button
                onClick={() => handleCreateNew("marketing")}
                style={{
                  padding: "20px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "#3b82f6";
                  e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.background = "white";
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>📈</div>
                <h3 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                  Template Marketing
                </h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#6b7280" }}>
                  Perfeito para campanhas e promoções com CTA
                </p>
              </button>

              {/* Newsletter Template */}
              <button
                onClick={() => handleCreateNew("newsletter")}
                style={{
                  padding: "20px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "#3b82f6";
                  e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.background = "white";
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>📰</div>
                <h3 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                  Template Newsletter
                </h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#6b7280" }}>
                  Ideal para comunicados periódicos e artigos
                </p>
              </button>

              {/* Notification Template */}
              <button
                onClick={() => handleCreateNew("notification")}
                style={{
                  padding: "20px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "#3b82f6";
                  e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.background = "white";
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>🔔</div>
                <h3 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                  Template Notificação
                </h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#6b7280" }}>
                  Perfeito para alertas e confirmações
                </p>
              </button>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
            >
              <button
                onClick={() => setShowNewTemplateModal(false)}
                style={{
                  padding: "10px 20px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  background: "white",
                  color: "#6b7280",
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

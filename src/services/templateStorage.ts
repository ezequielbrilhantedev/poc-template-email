import type { Template } from '../types';

const TEMPLATES_KEY = 'email_templates';
const TEMPLATE_PREFIX = 'email_template_';

export class TemplateStorage {
  static getAllTemplates(): Template[] {
    try {
      const templatesJson = localStorage.getItem(TEMPLATES_KEY);
      return templatesJson ? JSON.parse(templatesJson) : [];
    } catch {
      return [];
    }
  }

  static getTemplate(id: string): Template | null {
    try {
      const templateJson = localStorage.getItem(`${TEMPLATE_PREFIX}${id}`);
      return templateJson ? JSON.parse(templateJson) : null;
    } catch {
      return null;
    }
  }

  static saveTemplate(template: Template): void {
    try {
      // Update timestamps
      template.updatedAt = new Date().toISOString();
      if (!template.createdAt) {
        template.createdAt = template.updatedAt;
      }

      // Save individual template
      localStorage.setItem(`${TEMPLATE_PREFIX}${template.id}`, JSON.stringify(template));

      // Update templates list
      const templates = this.getAllTemplates();
      const existingIndex = templates.findIndex(t => t.id === template.id);
      
      if (existingIndex >= 0) {
        templates[existingIndex] = template;
      } else {
        templates.push(template);
      }

      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Error saving template:', error);
    }
  }

  static deleteTemplate(id: string): void {
    try {
      localStorage.removeItem(`${TEMPLATE_PREFIX}${id}`);
      
      const templates = this.getAllTemplates().filter(t => t.id !== id);
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  }

  static getPublishedTemplates(): Template[] {
    return this.getAllTemplates().filter(t => t.published);
  }
}

// Default template for demo
export const defaultTemplate: Template = {
  id: 'template-marketing-card',
  name: 'Template Marketing Card',
  html: `<!-- TEMPLATE MARKETING CARD -->
<div class="page">
  <div class="content">

    <div style="display:flex; align-items:center; gap:12px; margin-bottom: 10px;">
      <img src="{{logoUrl}}" alt="Logo" style="height:48px; width:auto; display:block;" />
      <span class="badge">{{badge}}</span>
    </div>

    <h1>{{headline}}</h1>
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
</div>`,
  css: `.page { border-top: 6px solid #111827; }
.btn { background: #0f172a; }`,
  placeholders: [
    { key: 'logoUrl', label: 'Logo URL', type: 'image', required: false, defaultValue: '' },
    { key: 'badge', label: 'Badge', type: 'text', required: false, defaultValue: 'Novidade' },
    { key: 'headline', label: 'Título Principal', type: 'text', required: true, defaultValue: '' },
    { key: 'subheadline', label: 'Subtítulo', type: 'richtext', required: false, defaultValue: '' },
    { key: 'status', label: 'Status', type: 'text', required: false, defaultValue: '' },
    { key: 'valor', label: 'Valor', type: 'text', required: false, defaultValue: '' },
    { key: 'ctaText', label: 'Texto do Botão', type: 'text', required: true, defaultValue: 'Saiba Mais' },
    { key: 'ctaLink', label: 'Link do Botão', type: 'url', required: true, defaultValue: '' },
    { key: 'footer', label: 'Rodapé', type: 'text', required: false, defaultValue: '' }
  ],
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  published: true
};

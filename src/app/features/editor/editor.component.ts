import { Component, OnInit, inject, signal, computed, effect, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { Project, ProjectStatus } from '../../core/models';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private meta = inject(Meta);
  private titleService = inject(Title);
  private platformId = inject(PLATFORM_ID);

  projectForm!: FormGroup;
  isLoading = signal(true);
  isSaving = signal(false);
  isEditMode = signal(false);
  projectId = signal<string | null>(null);

  // Markdown
  markdownContent = signal('');
  showPreview = signal(true);

  // Tags input
  tagInput = signal('');
  technologies = signal<string[]>([]);
  tags = signal<string[]>([]);

  // Cover image
  coverImagePreview = signal<string | null>(null);

  // Autosave
  lastSaved = signal<Date | null>(null);
  hasUnsavedChanges = signal(false);

  renderedMarkdown = computed(() => {
    return this.parseMarkdown(this.markdownContent());
  });

  constructor() {
    // Autosave effect
    effect(() => {
      const content = this.markdownContent();
      if (content && this.hasUnsavedChanges()) {
        // Debounced autosave would go here
      }
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id && id !== 'new') {
      this.isEditMode.set(true);
      this.projectId.set(id);
      this.loadProject(id);
    } else {
      this.isEditMode.set(false);
      this.initForm();
      this.isLoading.set(false);
    }

    this.titleService.setTitle(
      this.isEditMode() ? 'Éditer le projet — ProjectForge' : 'Nouveau Projet — ProjectForge'
    );
    this.meta.updateTag({ name: 'robots', content: 'noindex,nofollow' });

    // Warn before leaving with unsaved changes
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    }
  }

  private handleBeforeUnload(e: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      e.preventDefault();
      e.returnValue = '';
    }
  }

  private initForm(project?: Project): void {
    this.projectForm = this.fb.group({
      title: [project?.title || '', [Validators.required, Validators.minLength(3)]],
      slug: [project?.slug || '', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
      shortDescription: [
        project?.shortDescription || '',
        [Validators.required, Validators.maxLength(200)],
      ],
      status: [project?.status || 'draft'],
      featured: [project?.featured || false],
      githubUrl: [project?.githubUrl || ''],
      demoUrl: [project?.demoUrl || ''],
    });

    if (project) {
      this.markdownContent.set(project.content);
      this.technologies.set(project.technologies || []);
      this.tags.set(project.tags || []);
      this.coverImagePreview.set(project.coverImage || null);
    }

    // Auto-generate slug from title
    this.projectForm.get('title')?.valueChanges.subscribe((title) => {
      if (!this.isEditMode()) {
        const slug = this.generateSlug(title);
        this.projectForm.patchValue({ slug }, { emitEvent: false });
      }
      this.hasUnsavedChanges.set(true);
    });
  }

  private loadProject(id: string): void {
    // Mock load - will be replaced with API call
    setTimeout(() => {
      const mockProject: Project = {
        id,
        title: 'Mon Super Projet',
        slug: 'mon-super-projet',
        shortDescription: 'Une description courte du projet',
        content: `# Mon Super Projet

## Introduction

Bienvenue dans ce projet incroyable !

## Fonctionnalités

- ✅ Feature 1
- ✅ Feature 2
- ✅ Feature 3

## Installation

\`\`\`bash
npm install
npm run dev
\`\`\`

## Code Example

\`\`\`typescript
const hello = (name: string) => {
  console.log(\`Hello, \${name}!\`);
};
\`\`\`

## Conclusion

Merci d'avoir lu !`,
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
        images: [],
        technologies: ['Angular', 'TypeScript', 'SCSS'],
        tags: ['frontend', 'web'],
        status: 'draft',
        featured: false,
        viewCount: 0,
        githubUrl: 'https://github.com/example/project',
        demoUrl: 'https://example.com',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        authorId: '1',
      };

      this.initForm(mockProject);
      this.isLoading.set(false);
    }, 500);
  }

  // Markdown parsing
  private parseMarkdown(md: string): string {
    if (!md) return '';

    let html = md
      // Code blocks
      .replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
        return `<pre class="code-block" data-language="${lang || ''}"><code>${this.escapeHtml(
          code.trim()
        )}</code></pre>`;
      })
      // Inline code
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      // Headers
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Bold & Italic
      .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      // Images
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />')
      // Unordered lists
      .replace(/^\s*[-*]\s+(.*$)/gim, '<li>$1</li>')
      // Ordered lists
      .replace(/^\s*\d+\.\s+(.*$)/gim, '<li>$1</li>')
      // Blockquotes
      .replace(/^>\s+(.*$)/gim, '<blockquote>$1</blockquote>')
      // Horizontal rules
      .replace(/^---$/gim, '<hr />')
      // Paragraphs
      .replace(/\n\n/g, '</p><p>')
      // Line breaks
      .replace(/\n/g, '<br />');

    // Wrap list items
    html = html.replace(/(<li>.*<\/li>)+/gs, '<ul>$&</ul>');

    return `<p>${html}</p>`;
  }

  private escapeHtml(text: string): string {
    const div = isPlatformBrowser(this.platformId) ? document.createElement('div') : null;
    if (div) {
      div.textContent = text;
      return div.innerHTML;
    }
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  // Tags management
  addTechnology(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const input = (event.target as HTMLInputElement).value.trim();
      if (input && !this.technologies().includes(input)) {
        this.technologies.update((t) => [...t, input]);
        (event.target as HTMLInputElement).value = '';
        this.hasUnsavedChanges.set(true);
      }
    }
  }

  removeTechnology(tech: string): void {
    this.technologies.update((t) => t.filter((item) => item !== tech));
    this.hasUnsavedChanges.set(true);
  }

  addTag(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const input = (event.target as HTMLInputElement).value.trim().toLowerCase();
      if (input && !this.tags().includes(input)) {
        this.tags.update((t) => [...t, input]);
        (event.target as HTMLInputElement).value = '';
        this.hasUnsavedChanges.set(true);
      }
    }
  }

  removeTag(tag: string): void {
    this.tags.update((t) => t.filter((item) => item !== tag));
    this.hasUnsavedChanges.set(true);
  }

  // Cover image
  onCoverImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.coverImagePreview.set(e.target?.result as string);
        this.hasUnsavedChanges.set(true);
      };
      reader.readAsDataURL(file);
    }
  }

  removeCoverImage(): void {
    this.coverImagePreview.set(null);
    this.hasUnsavedChanges.set(true);
  }

  // Editor toolbar actions
  insertMarkdown(type: string): void {
    const textarea = isPlatformBrowser(this.platformId)
      ? (document.querySelector('.editor__textarea') as HTMLTextAreaElement)
      : null;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = this.markdownContent();
    const selected = text.substring(start, end);

    let insert = '';
    let cursorOffset = 0;

    switch (type) {
      case 'bold':
        insert = `**${selected || 'texte en gras'}**`;
        cursorOffset = selected ? insert.length : 2;
        break;
      case 'italic':
        insert = `*${selected || 'texte en italique'}*`;
        cursorOffset = selected ? insert.length : 1;
        break;
      case 'heading':
        insert = `## ${selected || 'Titre'}`;
        cursorOffset = insert.length;
        break;
      case 'link':
        insert = `[${selected || 'texte du lien'}](url)`;
        cursorOffset = selected ? insert.length - 5 : 1;
        break;
      case 'image':
        insert = `![${selected || 'alt text'}](url)`;
        cursorOffset = selected ? insert.length - 5 : 2;
        break;
      case 'code':
        insert = selected.includes('\n')
          ? `\`\`\`\n${selected || 'code'}\n\`\`\``
          : `\`${selected || 'code'}\``;
        cursorOffset = 1;
        break;
      case 'list':
        insert = `- ${selected || 'élément de liste'}`;
        cursorOffset = insert.length;
        break;
      case 'quote':
        insert = `> ${selected || 'citation'}`;
        cursorOffset = insert.length;
        break;
    }

    const newText = text.substring(0, start) + insert + text.substring(end);
    this.markdownContent.set(newText);
    this.hasUnsavedChanges.set(true);

    // Restore focus
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + cursorOffset, start + cursorOffset);
    }, 0);
  }

  togglePreview(): void {
    this.showPreview.update((v) => !v);
  }

  onContentChange(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.markdownContent.set(value);
    this.hasUnsavedChanges.set(true);
  }

  // Save
  saveProject(status?: ProjectStatus): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);

    const project = {
      ...this.projectForm.value,
      content: this.markdownContent(),
      technologies: this.technologies(),
      tags: this.tags(),
      coverImage: this.coverImagePreview(),
      status: status || this.projectForm.get('status')?.value,
    };

    // Mock save - will be replaced with API call
    setTimeout(() => {
      console.log('Saving project:', project);
      this.isSaving.set(false);
      this.hasUnsavedChanges.set(false);
      this.lastSaved.set(new Date());

      if (!this.isEditMode()) {
        this.router.navigate(['/dashboard']);
      }
    }, 1000);
  }

  saveDraft(): void {
    this.saveProject('draft');
  }

  publish(): void {
    this.saveProject('published');
  }

  getErrorMessage(field: string): string {
    const control = this.projectForm.get(field);
    if (!control?.errors || !control.touched) return '';

    if (control.errors['required']) return 'Ce champ est requis';
    if (control.errors['minlength'])
      return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['maxlength'])
      return `Maximum ${control.errors['maxlength'].requiredLength} caractères`;
    if (control.errors['pattern'])
      return 'Format invalide (lettres, chiffres et tirets uniquement)';

    return '';
  }
}

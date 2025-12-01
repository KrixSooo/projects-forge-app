import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Project } from '../../core/models';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private meta = inject(Meta);
  private title = inject(Title);

  project = signal<Project | null>(null);
  isLoading = signal(true);
  htmlContent = signal('');

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.loadProject(slug);
    }
  }

  loadProject(slug: string): void {
    // Mock data - will be replaced with API call
    setTimeout(() => {
      const mockProject: Project = {
        id: '1',
        title: 'E-Commerce Platform',
        slug: 'e-commerce-platform',
        shortDescription: 'Une plateforme e-commerce moderne construite avec Angular et Node.js.',
        content: `# E-Commerce Platform

## Aperçu

Cette plateforme e-commerce est une solution complète pour les entreprises souhaitant vendre en ligne. Elle offre une expérience utilisateur fluide et moderne.

## Fonctionnalités principales

- 🛒 Panier d'achat dynamique
- 💳 Paiement sécurisé avec Stripe
- 📦 Gestion des stocks en temps réel
- 👤 Authentification utilisateur
- 📊 Dashboard administrateur

## Technologies utilisées

- **Frontend**: Angular 21, SCSS, RxJS
- **Backend**: Node.js, Express, MongoDB
- **Paiement**: Stripe API
- **Déploiement**: Docker, AWS

## Architecture

L'application suit une architecture clean avec séparation claire des responsabilités:

\`\`\`
src/
├── app/
│   ├── core/          # Services singleton
│   ├── shared/        # Composants partagés
│   ├── features/      # Modules fonctionnels
│   └── store/         # État global NgRx
\`\`\`

## Installation

\`\`\`bash
npm install
npm run start
\`\`\`

## Screenshots

[Images du projet à venir]

## Liens

- [Code source GitHub](https://github.com)
- [Démo en ligne](https://demo.example.com)
`,
        images: ['/assets/projects/ecommerce.jpg', '/assets/projects/ecommerce-2.jpg'],
        technologies: ['Angular', 'Node.js', 'MongoDB', 'Stripe', 'Docker', 'AWS'],
        tags: ['Angular', 'Node.js', 'TypeScript', 'E-Commerce'],
        status: 'published',
        featured: true,
        viewCount: 245,
        githubUrl: 'https://github.com/example/ecommerce',
        demoUrl: 'https://demo.example.com',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-20T15:30:00Z',
        authorId: '1',
      };

      this.project.set(mockProject);
      this.parseMarkdown(mockProject.content);
      this.updateSEO(mockProject);
      this.isLoading.set(false);
    }, 300);
  }

  parseMarkdown(markdown: string): void {
    // Simple markdown to HTML conversion (basic)
    // In production, use marked or markdown-it with sanitization
    let html = markdown
      // Headers
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Bold
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      // Code blocks
      .replace(/```(\w+)?\n([\s\S]*?)```/gim, '<pre><code class="language-$1">$2</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      // Lists
      .replace(/^\- (.*$)/gim, '<li>$1</li>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      // Paragraphs
      .replace(/\n\n/gim, '</p><p>')
      // Line breaks
      .replace(/\n/gim, '<br>');

    // Wrap lists
    html = html.replace(/(<li>.*<\/li>)/gim, '<ul>$1</ul>');

    // Clean up
    html = `<p>${html}</p>`;
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p><h/g, '<h');
    html = html.replace(/<\/h(\d)><\/p>/g, '</h$1>');
    html = html.replace(/<p><pre>/g, '<pre>');
    html = html.replace(/<\/pre><\/p>/g, '</pre>');
    html = html.replace(/<p><ul>/g, '<ul>');
    html = html.replace(/<\/ul><\/p>/g, '</ul>');

    this.htmlContent.set(html);
  }

  updateSEO(project: Project): void {
    this.title.setTitle(`${project.title} — ProjectForge`);
    this.meta.updateTag({ name: 'description', content: project.shortDescription });
    this.meta.updateTag({ property: 'og:title', content: project.title });
    this.meta.updateTag({ property: 'og:description', content: project.shortDescription });
    if (project.coverImage) {
      this.meta.updateTag({ property: 'og:image', content: project.coverImage });
    } else if (project.images && project.images.length > 0) {
      this.meta.updateTag({ property: 'og:image', content: project.images[0] });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}

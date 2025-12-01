import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { Project } from '../../core/models';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  private meta = inject(Meta);
  private title = inject(Title);

  // State
  projects = signal<Project[]>([]);
  isLoading = signal(true);
  searchQuery = signal('');
  selectedTag = signal<string | null>(null);

  // Mock data - will be replaced with API call
  availableTags = signal([
    'Angular',
    'React',
    'Node.js',
    'TypeScript',
    'Python',
    'DevOps',
    'Cloud',
  ]);

  // Computed filtered projects
  filteredProjects = computed(() => {
    let result = this.projects();

    const query = this.searchQuery().toLowerCase();
    if (query) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.shortDescription.toLowerCase().includes(query) ||
          p.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    const tag = this.selectedTag();
    if (tag) {
      result = result.filter((p) => p.tags.includes(tag));
    }

    return result;
  });

  ngOnInit(): void {
    this.title.setTitle('Projets — ProjectForge');
    this.meta.updateTag({
      name: 'description',
      content:
        'Découvrez tous les projets créés avec ProjectForge. Filtrez par technologie et explorez des projets techniques de qualité.',
    });

    this.loadProjects();
  }

  loadProjects(): void {
    // Mock data - will be replaced with API call
    setTimeout(() => {
      this.projects.set([
        {
          id: '1',
          title: 'E-Commerce Platform',
          slug: 'e-commerce-platform',
          shortDescription: 'Une plateforme e-commerce moderne construite avec Angular et Node.js.',
          content: '# E-Commerce Platform\n\nDescription complète du projet...',
          images: ['/assets/projects/ecommerce.jpg'],
          technologies: ['Angular', 'Node.js', 'MongoDB', 'Stripe'],
          tags: ['Angular', 'Node.js', 'TypeScript'],
          status: 'published',
          featured: true,
          viewCount: 245,
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-01-20T15:30:00Z',
          authorId: '1',
        },
        {
          id: '2',
          title: 'Task Manager API',
          slug: 'task-manager-api',
          shortDescription: 'API RESTful pour la gestion de tâches avec authentification JWT.',
          content: '# Task Manager API\n\nDescription complète...',
          images: ['/assets/projects/taskapi.jpg'],
          technologies: ['Node.js', 'Express', 'PostgreSQL', 'JWT'],
          tags: ['Node.js', 'TypeScript', 'DevOps'],
          status: 'published',
          featured: false,
          viewCount: 178,
          createdAt: '2024-02-01T09:00:00Z',
          updatedAt: '2024-02-10T12:00:00Z',
          authorId: '1',
        },
        {
          id: '3',
          title: 'Dashboard Analytics',
          slug: 'dashboard-analytics',
          shortDescription: 'Tableau de bord interactif avec graphiques temps réel.',
          content: '# Dashboard Analytics\n\nDescription...',
          images: ['/assets/projects/dashboard.jpg'],
          technologies: ['React', 'D3.js', 'WebSocket'],
          tags: ['React', 'TypeScript'],
          status: 'published',
          featured: true,
          viewCount: 312,
          createdAt: '2024-02-20T14:00:00Z',
          updatedAt: '2024-02-25T10:00:00Z',
          authorId: '2',
        },
        {
          id: '4',
          title: 'Cloud Infrastructure',
          slug: 'cloud-infrastructure',
          shortDescription: 'Infrastructure as Code avec Terraform et AWS.',
          content: '# Cloud Infrastructure\n\nDescription...',
          images: ['/assets/projects/cloud.jpg'],
          technologies: ['Terraform', 'AWS', 'Docker', 'Kubernetes'],
          tags: ['DevOps', 'Cloud'],
          status: 'published',
          featured: false,
          viewCount: 89,
          createdAt: '2024-03-01T08:00:00Z',
          updatedAt: '2024-03-05T16:00:00Z',
          authorId: '1',
        },
        {
          id: '5',
          title: 'ML Pipeline',
          slug: 'ml-pipeline',
          shortDescription: 'Pipeline de machine learning automatisé avec Python.',
          content: '# ML Pipeline\n\nDescription...',
          images: ['/assets/projects/ml.jpg'],
          technologies: ['Python', 'TensorFlow', 'MLflow', 'Docker'],
          tags: ['Python', 'DevOps'],
          status: 'published',
          featured: true,
          viewCount: 156,
          createdAt: '2024-03-10T11:00:00Z',
          updatedAt: '2024-03-15T09:00:00Z',
          authorId: '2',
        },
        {
          id: '6',
          title: 'Angular Component Library',
          slug: 'angular-component-library',
          shortDescription: 'Bibliothèque de composants UI réutilisables pour Angular.',
          content: '# Angular Component Library\n\nDescription...',
          images: ['/assets/projects/library.jpg'],
          technologies: ['Angular', 'SCSS', 'Storybook'],
          tags: ['Angular', 'TypeScript'],
          status: 'published',
          featured: false,
          viewCount: 203,
          createdAt: '2024-03-20T13:00:00Z',
          updatedAt: '2024-03-25T17:00:00Z',
          authorId: '1',
        },
      ]);
      this.isLoading.set(false);
    }, 500);
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  onTagClick(tag: string): void {
    if (this.selectedTag() === tag) {
      this.selectedTag.set(null);
    } else {
      this.selectedTag.set(tag);
    }
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedTag.set(null);
  }
}

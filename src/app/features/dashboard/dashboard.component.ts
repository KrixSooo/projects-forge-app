import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Project, ProjectStatus } from '../../core/models';

interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalViews: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private meta = inject(Meta);
  private title = inject(Title);

  isLoading = signal(true);
  projects = signal<Project[]>([]);

  stats = computed<DashboardStats>(() => {
    const allProjects = this.projects();
    return {
      totalProjects: allProjects.length,
      publishedProjects: allProjects.filter((p) => p.status === 'published').length,
      draftProjects: allProjects.filter((p) => p.status === 'draft').length,
      totalViews: allProjects.reduce((sum, p) => sum + (p.viewCount || 0), 0),
    };
  });

  recentProjects = computed(() => {
    return this.projects()
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  });

  ngOnInit(): void {
    this.title.setTitle('Dashboard — ProjectForge');
    this.meta.updateTag({ name: 'robots', content: 'noindex,nofollow' });

    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    // Mock data - will be replaced with API call
    setTimeout(() => {
      this.projects.set([
        {
          id: '1',
          title: 'ProjectForge',
          slug: 'projectforge',
          shortDescription: 'Plateforme de gestion de projets',
          content: '',
          coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
          images: [],
          technologies: ['Angular', 'NestJS', 'PostgreSQL'],
          tags: ['fullstack', 'saas'],
          status: 'published',
          featured: true,
          viewCount: 1247,
          createdAt: '2024-01-15T00:00:00Z',
          updatedAt: '2024-06-01T00:00:00Z',
          authorId: '1',
        },
        {
          id: '2',
          title: 'AI Code Assistant',
          slug: 'ai-code-assistant',
          shortDescription: "Assistant de code basé sur l'IA",
          content: '',
          coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600',
          images: [],
          technologies: ['Python', 'TensorFlow', 'FastAPI'],
          tags: ['ai', 'ml', 'backend'],
          status: 'published',
          featured: false,
          viewCount: 892,
          createdAt: '2024-02-20T00:00:00Z',
          updatedAt: '2024-05-15T00:00:00Z',
          authorId: '1',
        },
        {
          id: '3',
          title: 'Mobile Fitness App',
          slug: 'mobile-fitness-app',
          shortDescription: 'Application mobile de fitness',
          content: '',
          coverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600',
          images: [],
          technologies: ['Flutter', 'Firebase', 'Dart'],
          tags: ['mobile', 'health'],
          status: 'draft',
          featured: false,
          viewCount: 0,
          createdAt: '2024-04-10T00:00:00Z',
          updatedAt: '2024-06-05T00:00:00Z',
          authorId: '1',
        },
      ]);
      this.isLoading.set(false);
    }, 800);
  }

  getStatusLabel(status: ProjectStatus): string {
    const labels: Record<ProjectStatus, string> = {
      draft: 'Brouillon',
      published: 'Publié',
      archived: 'Archivé',
    };
    return labels[status];
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(date));
  }

  deleteProject(projectId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      this.projects.update((projects) => projects.filter((p) => p.id !== projectId));
    }
  }
}

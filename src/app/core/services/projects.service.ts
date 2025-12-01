import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, timer, throwError } from 'rxjs';
import { map, tap, catchError, delay } from 'rxjs/operators';

import { ProjectsStore } from '../store/projects.store';
import { Project, ProjectStatus } from '../models/project.model';
import { ApiResponse, PaginatedResponse } from '../models/api.model';

export interface ProjectFilters {
  search?: string;
  tags?: string[];
  status?: ProjectStatus | 'all';
  featured?: boolean;
}

export interface ProjectPagination {
  page: number;
  limit: number;
}

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private http = inject(HttpClient);
  private projectsStore = inject(ProjectsStore);
  private platformId = inject(PLATFORM_ID);

  private readonly API_URL = '/api/projects';

  // Mock data for development
  private mockProjects: Project[] = [
    {
      id: '1',
      title: 'E-Commerce Platform',
      slug: 'e-commerce-platform',
      shortDescription:
        'Plateforme e-commerce moderne avec panier, paiement Stripe et gestion des stocks.',
      content: '# E-Commerce Platform\n\nPlateforme complète pour la vente en ligne.',
      coverImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
      technologies: ['Angular', 'Node.js', 'MongoDB', 'Stripe'],
      tags: ['Angular', 'Node.js', 'E-Commerce'],
      status: 'published',
      featured: true,
      viewCount: 245,
      githubUrl: 'https://github.com',
      demoUrl: 'https://demo.example.com',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-20T15:30:00Z',
      authorId: '1',
    },
    {
      id: '2',
      title: 'Task Management App',
      slug: 'task-management-app',
      shortDescription:
        'Application de gestion de tâches avec drag & drop et collaboration en temps réel.',
      content: '# Task Management App\n\nGérez vos projets efficacement.',
      coverImage: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800',
      technologies: ['React', 'TypeScript', 'Firebase', 'Tailwind'],
      tags: ['React', 'Firebase', 'Productivity'],
      status: 'published',
      featured: true,
      viewCount: 189,
      githubUrl: 'https://github.com',
      demoUrl: 'https://demo.example.com',
      createdAt: '2024-02-10T08:00:00Z',
      updatedAt: '2024-02-15T12:00:00Z',
      authorId: '1',
    },
    {
      id: '3',
      title: 'AI Chat Assistant',
      slug: 'ai-chat-assistant',
      shortDescription:
        'Assistant conversationnel IA avec support multi-langue et contexte de conversation.',
      content: '# AI Chat Assistant\n\nAssistant intelligent pour vos besoins.',
      coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
      technologies: ['Python', 'FastAPI', 'OpenAI', 'PostgreSQL'],
      tags: ['Python', 'AI', 'ChatBot'],
      status: 'published',
      featured: false,
      viewCount: 312,
      githubUrl: 'https://github.com',
      createdAt: '2024-03-05T14:00:00Z',
      updatedAt: '2024-03-10T09:00:00Z',
      authorId: '1',
    },
    {
      id: '4',
      title: 'Portfolio Generator',
      slug: 'portfolio-generator',
      shortDescription: 'Générateur de portfolio développeur avec thèmes personnalisables.',
      content: '# Portfolio Generator\n\nCréez votre portfolio en quelques clics.',
      coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      technologies: ['Vue.js', 'Nuxt', 'Prisma', 'Vercel'],
      tags: ['Vue.js', 'Nuxt', 'Portfolio'],
      status: 'published',
      featured: false,
      viewCount: 156,
      githubUrl: 'https://github.com',
      demoUrl: 'https://demo.example.com',
      createdAt: '2024-01-25T11:00:00Z',
      updatedAt: '2024-02-01T16:00:00Z',
      authorId: '1',
    },
    {
      id: '5',
      title: 'Real-time Analytics Dashboard',
      slug: 'realtime-analytics-dashboard',
      shortDescription: 'Dashboard analytique avec visualisations en temps réel et alertes.',
      content: '# Real-time Analytics Dashboard\n\nVisualisez vos données en temps réel.',
      coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      technologies: ['Angular', 'D3.js', 'WebSocket', 'Redis'],
      tags: ['Angular', 'D3.js', 'Analytics'],
      status: 'draft',
      featured: false,
      viewCount: 78,
      githubUrl: 'https://github.com',
      createdAt: '2024-04-01T09:00:00Z',
      updatedAt: '2024-04-05T14:00:00Z',
      authorId: '1',
    },
    {
      id: '6',
      title: 'Mobile Fitness Tracker',
      slug: 'mobile-fitness-tracker',
      shortDescription: 'Application mobile de suivi fitness avec intégration wearables.',
      content: '# Mobile Fitness Tracker\n\nSuivez vos objectifs fitness.',
      coverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800',
      technologies: ['React Native', 'Expo', 'HealthKit', 'Node.js'],
      tags: ['React Native', 'Mobile', 'Health'],
      status: 'published',
      featured: true,
      viewCount: 423,
      githubUrl: 'https://github.com',
      demoUrl: 'https://demo.example.com',
      createdAt: '2024-02-20T10:00:00Z',
      updatedAt: '2024-03-01T11:00:00Z',
      authorId: '1',
    },
  ];

  /**
   * Get all projects with optional filters and pagination
   */
  getProjects(
    filters?: ProjectFilters,
    pagination?: ProjectPagination
  ): Observable<PaginatedResponse<Project>> {
    this.projectsStore.setLoading(true);

    // Mock implementation
    return timer(500).pipe(
      map(() => {
        let result = [...this.mockProjects];

        // Apply filters
        if (filters?.search) {
          const search = filters.search.toLowerCase();
          result = result.filter(
            (p) =>
              p.title.toLowerCase().includes(search) ||
              p.shortDescription.toLowerCase().includes(search) ||
              p.tags.some((t) => t.toLowerCase().includes(search))
          );
        }

        if (filters?.tags?.length) {
          result = result.filter((p) => filters.tags!.some((tag) => p.tags.includes(tag)));
        }

        if (filters?.status && filters.status !== 'all') {
          result = result.filter((p) => p.status === filters.status);
        }

        if (filters?.featured !== undefined) {
          result = result.filter((p) => p.featured === filters.featured);
        }

        const total = result.length;

        // Apply pagination
        if (pagination) {
          const start = (pagination.page - 1) * pagination.limit;
          result = result.slice(start, start + pagination.limit);
        }

        return {
          data: result,
          total,
          page: pagination?.page || 1,
          limit: pagination?.limit || result.length,
          totalPages: Math.ceil(total / (pagination?.limit || result.length)),
        };
      }),
      tap((response) => {
        this.projectsStore.loadProjectsSuccess(response.data, response.total);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors du chargement des projets');
        return throwError(() => error);
      })
    );
  }

  /**
   * Get featured projects
   */
  getFeaturedProjects(limit = 3): Observable<Project[]> {
    return this.getProjects({ featured: true }, { page: 1, limit }).pipe(
      map((response) => response.data)
    );
  }

  /**
   * Get a single project by slug
   */
  getProjectBySlug(slug: string): Observable<Project | null> {
    this.projectsStore.setLoading(true);

    return timer(300).pipe(
      map(() => {
        const project = this.mockProjects.find((p) => p.slug === slug);
        return project || null;
      }),
      tap((project) => {
        this.projectsStore.setSelectedProject(project);
        this.projectsStore.setLoading(false);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors du chargement du projet');
        return throwError(() => error);
      })
    );
  }

  /**
   * Get a single project by ID
   */
  getProjectById(id: string): Observable<Project | null> {
    this.projectsStore.setLoading(true);

    return timer(300).pipe(
      map(() => {
        const project = this.mockProjects.find((p) => p.id === id);
        return project || null;
      }),
      tap((project) => {
        this.projectsStore.setSelectedProject(project);
        this.projectsStore.setLoading(false);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors du chargement du projet');
        return throwError(() => error);
      })
    );
  }

  /**
   * Create a new project
   */
  createProject(
    project: Omit<Project, 'id' | 'slug' | 'createdAt' | 'updatedAt' | 'viewCount'>
  ): Observable<Project> {
    this.projectsStore.setLoading(true);

    return timer(800).pipe(
      map(() => {
        const now = new Date().toISOString();
        const newProject: Project = {
          ...project,
          id: Date.now().toString(),
          slug: this.generateSlug(project.title),
          viewCount: 0,
          createdAt: now,
          updatedAt: now,
        };

        this.mockProjects.unshift(newProject);
        return newProject;
      }),
      tap((newProject) => {
        this.projectsStore.addProject(newProject);
        this.projectsStore.setLoading(false);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors de la création du projet');
        return throwError(() => error);
      })
    );
  }

  /**
   * Update an existing project
   */
  updateProject(id: string, updates: Partial<Project>): Observable<Project> {
    this.projectsStore.setLoading(true);

    return timer(500).pipe(
      map(() => {
        const index = this.mockProjects.findIndex((p) => p.id === id);
        if (index === -1) throw new Error('Project not found');

        const updated = {
          ...this.mockProjects[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        // Regenerate slug if title changed
        if (updates.title) {
          updated.slug = this.generateSlug(updates.title);
        }

        this.mockProjects[index] = updated;
        return updated;
      }),
      tap((updated) => {
        this.projectsStore.updateProject(id, updated);
        this.projectsStore.setLoading(false);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors de la mise à jour du projet');
        return throwError(() => error);
      })
    );
  }

  /**
   * Delete a project
   */
  deleteProject(id: string): Observable<void> {
    this.projectsStore.setLoading(true);

    return timer(500).pipe(
      map(() => {
        const index = this.mockProjects.findIndex((p) => p.id === id);
        if (index === -1) throw new Error('Project not found');
        this.mockProjects.splice(index, 1);
      }),
      tap(() => {
        this.projectsStore.removeProject(id);
        this.projectsStore.setLoading(false);
      }),
      catchError((error) => {
        this.projectsStore.setError('Erreur lors de la suppression du projet');
        return throwError(() => error);
      })
    );
  }

  /**
   * Upload project image
   */
  uploadImage(file: File): Observable<{ url: string }> {
    // Mock implementation - return a placeholder URL
    return timer(1000).pipe(
      map(() => {
        // In production, this would upload to a storage service
        return {
          url: URL.createObjectURL(file), // This works only client-side
        };
      })
    );
  }

  /**
   * Get all unique tags from projects
   */
  getAllTags(): Observable<string[]> {
    return of(this.projectsStore.allTags());
  }

  /**
   * Increment view count
   */
  incrementViewCount(id: string): Observable<void> {
    const project = this.mockProjects.find((p) => p.id === id);
    if (project) {
      project.viewCount++;
      this.projectsStore.updateProject(id, { viewCount: project.viewCount });
    }
    return of(void 0);
  }

  // Helpers
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with dashes
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing dashes
  }
}

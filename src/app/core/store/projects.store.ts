import { Injectable, computed, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Project, ProjectStatus } from '../models/project.model';

export interface ProjectsState {
  projects: Project[];
  selectedProject: Project | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    search: string;
    tags: string[];
    status: ProjectStatus | 'all';
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const initialState: ProjectsState = {
  projects: [],
  selectedProject: null,
  isLoading: false,
  error: null,
  filters: {
    search: '',
    tags: [],
    status: 'all',
  },
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
  },
};

@Injectable({ providedIn: 'root' })
export class ProjectsStore {
  private platformId = inject(PLATFORM_ID);

  // Private state
  private readonly state = signal<ProjectsState>(initialState);

  // Public selectors (computed)
  readonly projects = computed(() => this.state().projects);
  readonly selectedProject = computed(() => this.state().selectedProject);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly error = computed(() => this.state().error);
  readonly filters = computed(() => this.state().filters);
  readonly pagination = computed(() => this.state().pagination);

  // Derived selectors
  readonly filteredProjects = computed(() => {
    const { projects, filters } = this.state();
    let result = [...projects];

    // Filter by search
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search) ||
          p.tags.some((t) => t.toLowerCase().includes(search))
      );
    }

    // Filter by tags
    if (filters.tags.length > 0) {
      result = result.filter((p) => filters.tags.some((tag) => p.tags.includes(tag)));
    }

    // Filter by status
    if (filters.status !== 'all') {
      result = result.filter((p) => p.status === filters.status);
    }

    return result;
  });

  readonly featuredProjects = computed(() => this.state().projects.filter((p) => p.featured));

  readonly publishedProjects = computed(() =>
    this.state().projects.filter((p) => p.status === 'published')
  );

  readonly allTags = computed(() => {
    const tags = new Set<string>();
    this.state().projects.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  });

  readonly totalPages = computed(() => {
    const { total, limit } = this.state().pagination;
    return Math.ceil(total / limit);
  });

  // Actions
  setLoading(isLoading: boolean): void {
    this.state.update((state) => ({ ...state, isLoading, error: null }));
  }

  setError(error: string): void {
    this.state.update((state) => ({ ...state, error, isLoading: false }));
  }

  clearError(): void {
    this.state.update((state) => ({ ...state, error: null }));
  }

  loadProjectsSuccess(projects: Project[], total?: number): void {
    this.state.update((state) => ({
      ...state,
      projects,
      isLoading: false,
      error: null,
      pagination: {
        ...state.pagination,
        total: total ?? projects.length,
      },
    }));
  }

  setSelectedProject(project: Project | null): void {
    this.state.update((state) => ({ ...state, selectedProject: project }));
  }

  addProject(project: Project): void {
    this.state.update((state) => ({
      ...state,
      projects: [project, ...state.projects],
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
    }));
  }

  updateProject(id: string, updates: Partial<Project>): void {
    this.state.update((state) => ({
      ...state,
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      selectedProject:
        state.selectedProject?.id === id
          ? { ...state.selectedProject, ...updates }
          : state.selectedProject,
    }));
  }

  removeProject(id: string): void {
    this.state.update((state) => ({
      ...state,
      projects: state.projects.filter((p) => p.id !== id),
      selectedProject: state.selectedProject?.id === id ? null : state.selectedProject,
      pagination: {
        ...state.pagination,
        total: Math.max(0, state.pagination.total - 1),
      },
    }));
  }

  // Filter actions
  setSearchFilter(search: string): void {
    this.state.update((state) => ({
      ...state,
      filters: { ...state.filters, search },
    }));
  }

  setTagsFilter(tags: string[]): void {
    this.state.update((state) => ({
      ...state,
      filters: { ...state.filters, tags },
    }));
  }

  toggleTagFilter(tag: string): void {
    this.state.update((state) => {
      const tags = state.filters.tags.includes(tag)
        ? state.filters.tags.filter((t) => t !== tag)
        : [...state.filters.tags, tag];
      return { ...state, filters: { ...state.filters, tags } };
    });
  }

  setStatusFilter(status: ProjectStatus | 'all'): void {
    this.state.update((state) => ({
      ...state,
      filters: { ...state.filters, status },
    }));
  }

  clearFilters(): void {
    this.state.update((state) => ({
      ...state,
      filters: initialState.filters,
    }));
  }

  // Pagination actions
  setPage(page: number): void {
    this.state.update((state) => ({
      ...state,
      pagination: { ...state.pagination, page },
    }));
  }

  setLimit(limit: number): void {
    this.state.update((state) => ({
      ...state,
      pagination: { ...state.pagination, limit, page: 1 },
    }));
  }

  // Reset
  reset(): void {
    this.state.set(initialState);
  }
}

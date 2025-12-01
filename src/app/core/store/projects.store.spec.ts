import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { ProjectsStore } from './projects.store';
import { Project, ProjectStatus } from '../models';

describe('ProjectsStore', () => {
  let store: ProjectsStore;
  let mockLocalStorage: { [key: string]: string };

  const mockProjects: Project[] = [
    {
      id: '1',
      title: 'Test Project 1',
      slug: 'test-project-1',
      shortDescription: 'Short desc 1',
      content: 'Test Description 1',
      coverImage: 'https://example.com/image1.jpg',
      technologies: ['Angular', 'TypeScript'],
      tags: ['Angular', 'TypeScript'],
      status: 'published' as ProjectStatus,
      featured: true,
      viewCount: 100,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T00:00:00Z',
      authorId: '1',
    },
    {
      id: '2',
      title: 'Test Project 2',
      slug: 'test-project-2',
      shortDescription: 'Short desc 2',
      content: 'Test Description 2',
      coverImage: 'https://example.com/image2.jpg',
      technologies: ['React', 'JavaScript'],
      tags: ['React', 'JavaScript'],
      status: 'draft' as ProjectStatus,
      featured: false,
      viewCount: 50,
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-15T00:00:00Z',
      authorId: '1',
    },
    {
      id: '3',
      title: 'Another Project',
      slug: 'another-project',
      shortDescription: 'Short desc 3',
      content: 'Another Description',
      coverImage: 'https://example.com/image3.jpg',
      technologies: ['Vue', 'TypeScript'],
      tags: ['Vue', 'TypeScript'],
      status: 'archived' as ProjectStatus,
      featured: false,
      viewCount: 25,
      createdAt: '2024-03-01T00:00:00Z',
      updatedAt: '2024-03-15T00:00:00Z',
      authorId: '1',
    },
  ];

  beforeEach(() => {
    mockLocalStorage = {};

    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete mockLocalStorage[key];
      }),
      clear: vi.fn(() => {
        mockLocalStorage = {};
      }),
    });

    TestBed.configureTestingModule({
      providers: [ProjectsStore, { provide: PLATFORM_ID, useValue: 'browser' }],
    });

    store = TestBed.inject(ProjectsStore);
    store.reset();
  });

  describe('Initial State', () => {
    it('should have empty projects array initially', () => {
      expect(store.projects()).toEqual([]);
    });

    it('should have selectedProject as null initially', () => {
      expect(store.selectedProject()).toBeNull();
    });

    it('should have isLoading as false initially', () => {
      expect(store.isLoading()).toBe(false);
    });

    it('should have error as null initially', () => {
      expect(store.error()).toBeNull();
    });

    it('should have default filters with status "all"', () => {
      const filters = store.filters();
      expect(filters.status).toBe('all');
      expect(filters.search).toBe('');
      expect(filters.tags).toEqual([]);
    });

    it('should have default pagination with limit 12', () => {
      const pagination = store.pagination();
      expect(pagination.page).toBe(1);
      expect(pagination.limit).toBe(12);
      expect(pagination.total).toBe(0);
    });
  });

  describe('loadProjectsSuccess', () => {
    it('should set projects array', () => {
      store.loadProjectsSuccess(mockProjects);
      expect(store.projects()).toEqual(mockProjects);
    });

    it('should set total from second parameter', () => {
      store.loadProjectsSuccess(mockProjects, 100);
      expect(store.pagination().total).toBe(100);
    });

    it('should set isLoading to false', () => {
      store.setLoading(true);
      store.loadProjectsSuccess(mockProjects);
      expect(store.isLoading()).toBe(false);
    });

    it('should replace existing projects', () => {
      store.loadProjectsSuccess(mockProjects);
      const newProjects = [mockProjects[0]];
      store.loadProjectsSuccess(newProjects);
      expect(store.projects()).toEqual(newProjects);
    });
  });

  describe('setSelectedProject', () => {
    it('should set selected project', () => {
      store.loadProjectsSuccess(mockProjects);
      store.setSelectedProject(mockProjects[0]);
      expect(store.selectedProject()).toEqual(mockProjects[0]);
    });

    it('should allow setting null', () => {
      store.loadProjectsSuccess(mockProjects);
      store.setSelectedProject(mockProjects[0]);
      store.setSelectedProject(null);
      expect(store.selectedProject()).toBeNull();
    });
  });

  describe('addProject', () => {
    it('should add a new project at the beginning', () => {
      store.loadProjectsSuccess([mockProjects[0]]);
      store.addProject(mockProjects[1]);
      expect(store.projects().length).toBe(2);
      expect(store.projects()[0]).toEqual(mockProjects[1]);
    });

    it('should increment total', () => {
      store.loadProjectsSuccess([mockProjects[0]], 1);
      store.addProject(mockProjects[1]);
      expect(store.pagination().total).toBe(2);
    });
  });

  describe('updateProject', () => {
    it('should update an existing project', () => {
      store.loadProjectsSuccess(mockProjects);
      store.updateProject('1', { title: 'Updated Title' });
      const updated = store.projects().find((p) => p.id === '1');
      expect(updated?.title).toBe('Updated Title');
    });

    it('should not modify other projects', () => {
      store.loadProjectsSuccess(mockProjects);
      store.updateProject('1', { title: 'Updated Title' });
      const project2 = store.projects().find((p) => p.id === '2');
      expect(project2?.title).toBe('Test Project 2');
    });

    it('should update selectedProject if it matches', () => {
      store.loadProjectsSuccess(mockProjects);
      store.setSelectedProject(mockProjects[0]);
      store.updateProject('1', { title: 'Updated Title' });
      expect(store.selectedProject()?.title).toBe('Updated Title');
    });
  });

  describe('removeProject', () => {
    it('should remove a project by id', () => {
      store.loadProjectsSuccess(mockProjects);
      store.removeProject('1');
      expect(store.projects().find((p) => p.id === '1')).toBeUndefined();
      expect(store.projects().length).toBe(2);
    });

    it('should decrement total', () => {
      store.loadProjectsSuccess(mockProjects, 3);
      store.removeProject('1');
      expect(store.pagination().total).toBe(2);
    });

    it('should clear selectedProject if it matches', () => {
      store.loadProjectsSuccess(mockProjects);
      store.setSelectedProject(mockProjects[0]);
      store.removeProject('1');
      expect(store.selectedProject()).toBeNull();
    });
  });

  describe('setLoading', () => {
    it('should set isLoading to true', () => {
      store.setLoading(true);
      expect(store.isLoading()).toBe(true);
    });

    it('should set isLoading to false', () => {
      store.setLoading(true);
      store.setLoading(false);
      expect(store.isLoading()).toBe(false);
    });

    it('should clear error when setting loading', () => {
      store.setError('Some error');
      store.setLoading(true);
      expect(store.error()).toBeNull();
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      store.setError('An error occurred');
      expect(store.error()).toBe('An error occurred');
    });

    it('should set isLoading to false', () => {
      store.setLoading(true);
      store.setError('An error occurred');
      expect(store.isLoading()).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should clear error', () => {
      store.setError('An error occurred');
      store.clearError();
      expect(store.error()).toBeNull();
    });
  });

  describe('Filter actions', () => {
    describe('setSearchFilter', () => {
      it('should set search filter', () => {
        store.setSearchFilter('test');
        expect(store.filters().search).toBe('test');
      });
    });

    describe('setTagsFilter', () => {
      it('should set tags filter', () => {
        store.setTagsFilter(['Angular', 'TypeScript']);
        expect(store.filters().tags).toEqual(['Angular', 'TypeScript']);
      });
    });

    describe('toggleTagFilter', () => {
      it('should add tag if not present', () => {
        store.toggleTagFilter('Angular');
        expect(store.filters().tags).toContain('Angular');
      });

      it('should remove tag if present', () => {
        store.setTagsFilter(['Angular', 'TypeScript']);
        store.toggleTagFilter('Angular');
        expect(store.filters().tags).not.toContain('Angular');
        expect(store.filters().tags).toContain('TypeScript');
      });
    });

    describe('setStatusFilter', () => {
      it('should set status filter', () => {
        store.setStatusFilter('published');
        expect(store.filters().status).toBe('published');
      });

      it('should accept "all" value', () => {
        store.setStatusFilter('published');
        store.setStatusFilter('all');
        expect(store.filters().status).toBe('all');
      });
    });

    describe('clearFilters', () => {
      it('should reset all filters to default', () => {
        store.setSearchFilter('test');
        store.setTagsFilter(['Angular']);
        store.setStatusFilter('published');
        store.clearFilters();
        expect(store.filters().search).toBe('');
        expect(store.filters().tags).toEqual([]);
        expect(store.filters().status).toBe('all');
      });
    });
  });

  describe('Pagination actions', () => {
    describe('setPage', () => {
      it('should set page', () => {
        store.setPage(5);
        expect(store.pagination().page).toBe(5);
      });
    });

    describe('setLimit', () => {
      it('should set limit', () => {
        store.setLimit(24);
        expect(store.pagination().limit).toBe(24);
      });

      it('should reset page to 1', () => {
        store.setPage(5);
        store.setLimit(24);
        expect(store.pagination().page).toBe(1);
      });
    });
  });

  describe('filteredProjects computed', () => {
    beforeEach(() => {
      store.loadProjectsSuccess(mockProjects);
    });

    it('should return all projects when no filters', () => {
      expect(store.filteredProjects().length).toBe(3);
    });

    it('should filter by status', () => {
      store.setStatusFilter('published');
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].status).toBe('published');
    });

    it('should filter by search term in title', () => {
      store.setSearchFilter('Another');
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].title).toBe('Another Project');
    });

    it('should filter by search term in shortDescription', () => {
      store.setSearchFilter('Short desc 2');
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('2');
    });

    it('should filter by tags', () => {
      store.setTagsFilter(['TypeScript']);
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(2);
    });

    it('should combine status and search filters', () => {
      store.setStatusFilter('published');
      store.setSearchFilter('test');
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should be case insensitive for search', () => {
      store.setSearchFilter('TEST PROJECT');
      const filtered = store.filteredProjects();
      expect(filtered.length).toBe(2);
    });
  });

  describe('featuredProjects computed', () => {
    it('should return only featured projects', () => {
      store.loadProjectsSuccess(mockProjects);
      const featured = store.featuredProjects();
      expect(featured.length).toBe(1);
      expect(featured[0].featured).toBe(true);
    });
  });

  describe('publishedProjects computed', () => {
    it('should return only published projects', () => {
      store.loadProjectsSuccess(mockProjects);
      const published = store.publishedProjects();
      expect(published.length).toBe(1);
      expect(published[0].status).toBe('published');
    });
  });

  describe('allTags computed', () => {
    it('should return unique sorted tags from all projects', () => {
      store.loadProjectsSuccess(mockProjects);
      const tags = store.allTags();
      expect(tags).toContain('Angular');
      expect(tags).toContain('TypeScript');
      expect(tags).toContain('React');
      expect(tags).toContain('JavaScript');
      expect(tags).toContain('Vue');
      expect(tags).toEqual([...tags].sort());
    });
  });

  describe('totalPages computed', () => {
    it('should calculate total pages correctly', () => {
      store.loadProjectsSuccess(mockProjects, 25);
      store.setLimit(10);
      expect(store.totalPages()).toBe(3);
    });
  });

  describe('reset', () => {
    it('should reset entire store to initial state', () => {
      store.loadProjectsSuccess(mockProjects);
      store.setSelectedProject(mockProjects[0]);
      store.setLoading(true);
      store.setSearchFilter('test');
      store.setPage(5);

      store.reset();

      expect(store.projects()).toEqual([]);
      expect(store.selectedProject()).toBeNull();
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
      expect(store.filters().status).toBe('all');
      expect(store.pagination().page).toBe(1);
    });
  });
});

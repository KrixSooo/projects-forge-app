import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { of, firstValueFrom } from 'rxjs';
import { ProjectsService } from './projects.service';
import { ProjectsStore } from '../store/projects.store';
import { Project } from '../models/project.model';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let projectsStore: ProjectsStore;

  const mockProject: Project = {
    id: '1',
    title: 'Test Project',
    slug: 'test-project',
    shortDescription: 'A test project',
    content: '# Test Content',
    coverImage: 'https://example.com/image.jpg',
    technologies: ['Angular', 'TypeScript'],
    tags: ['Angular', 'TypeScript'],
    status: 'published',
    featured: true,
    viewCount: 100,
    githubUrl: 'https://github.com',
    demoUrl: 'https://demo.example.com',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    authorId: '1',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsService,
        ProjectsStore,
        { provide: HttpClient, useValue: {} },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(ProjectsService);
    projectsStore = TestBed.inject(ProjectsStore);
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });
  });

  describe('getProjects', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      service.getProjects().subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('getFeaturedProjects', () => {
    it('should call getProjects with featured filter', () => {
      const getProjectsSpy = vi.spyOn(service, 'getProjects');

      service.getFeaturedProjects(3).subscribe();

      expect(getProjectsSpy).toHaveBeenCalledWith({ featured: true }, { page: 1, limit: 3 });
    });
  });

  describe('getProjectBySlug', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      service.getProjectBySlug('test-project').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('getProjectById', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      service.getProjectById('1').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('createProject', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      const projectData = {
        title: 'New Project',
        shortDescription: 'A new project',
        content: '# New Content',
        coverImage: 'https://example.com/new.jpg',
        technologies: ['React'],
        tags: ['React'],
        status: 'draft' as const,
        featured: false,
        authorId: '1',
      };

      service.createProject(projectData).subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('updateProject', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      service.updateProject('1', { title: 'Updated Title' }).subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('deleteProject', () => {
    it('should set loading state when called', () => {
      const setLoadingSpy = vi.spyOn(projectsStore, 'setLoading');

      service.deleteProject('1').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('getAllTags', () => {
    it('should return tags from store', async () => {
      projectsStore.loadProjectsSuccess([mockProject]);

      const tags = await firstValueFrom(service.getAllTags());

      expect(Array.isArray(tags)).toBe(true);
    });
  });

  describe('incrementViewCount', () => {
    it('should return void observable', async () => {
      const result = await firstValueFrom(service.incrementViewCount('1'));

      expect(result).toBeUndefined();
    });
  });

  describe('uploadImage', () => {
    it('should be defined', () => {
      expect(service.uploadImage).toBeDefined();
    });
  });
});

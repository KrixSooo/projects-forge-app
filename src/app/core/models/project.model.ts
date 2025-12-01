/**
 * Project Model - Core data structure for projects
 */

export type ProjectStatus = 'draft' | 'published' | 'archived';

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  coverImage?: string;
  images?: string[];
  technologies: string[];
  tags: string[];
  status: ProjectStatus;
  featured: boolean;
  viewCount: number;
  githubUrl?: string;
  demoUrl?: string;
  createdAt: string;
  updatedAt: string;
  authorId: string;
}

export interface ProjectCreate {
  title: string;
  shortDescription: string;
  content: string;
  coverImage?: string;
  images?: string[];
  technologies?: string[];
  tags?: string[];
  status?: ProjectStatus;
  featured?: boolean;
  githubUrl?: string;
  demoUrl?: string;
}

export interface ProjectUpdate extends Partial<ProjectCreate> {
  id: string;
}

export interface ProjectsResponse {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProjectFilter {
  q?: string;
  tag?: string;
  tech?: string;
  status?: ProjectStatus;
  featured?: boolean;
  page?: number;
  limit?: number;
}

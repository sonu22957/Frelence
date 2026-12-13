export interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  technologies: string[];
  image: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectFormInput {
  title: string;
  slug: string;
  description: string;
  category: string;
  technologies?: string[];
  image: string;
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  published?: boolean;
}

export interface ProjectsApiResponse {
  success: boolean;
  total?: number;
  message?: string;
  data: ProjectItem[];
}

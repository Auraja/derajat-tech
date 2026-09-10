export type Id = string | number;

export interface Project {
  id?: Id;
  slug: string;
  title: string;
  summary?: string;
  short_description?: string;
  description?: string;
  category?: string;
  year?: string | number;
  client?: string;
  role?: string;
  start_date?: string;
  end_date?: string;
  problem?: string;
  solution?: string;
  context?: string;
  approach?: string;
  architecture?: string;
  system_architecture?: string;
  technical_details?: string;
  dataset_input?: string;
  model?: string;
  evaluation?: string;
  metrics?: string;
  challenges?: string;
  deployment?: string;
  demo_url?: string;
  project_url?: string;
  results?: string;
  impact?: string;
  technologies?: string[] | string;
  stack?: string[] | string;
  thumbnail?: string;
  image_url?: string;
  github_url?: string;
  repository_url?: string;
  live_url?: string;
  published?: boolean;
  is_published?: boolean;
  featured?: boolean;
  is_featured?: boolean;
  sort_order?: number;
  order?: number;
  [key: string]: unknown;
}

export interface Experience {
  id?: Id;
  title?: string;
  company?: string;
  content?: string;
  organization: string;
  role: string;
  start_date?: string;
  end_date?: string;
  period?: string;
  description?: string;
  logo?: string;
  employment_type?: string;
  location?: string;
  highlights?: string[] | string;
  sort_order?: number;
  [key: string]: unknown;
}

export interface Skill {
  id?: Id;
  name: string;
  category?: string;
  level?: string | number;
  proficiency?: string | number;
  sort_order?: number;
  [key: string]: unknown;
}

export interface Certification {
  id?: Id;
  title?: string;
  company?: string;
  content?: string;
  name: string;
  issuer?: string;
  issue_date?: string;
  issued_at?: string;
  credential_url?: string;
  image?: string;
  description?: string;
  published?: boolean;
  sort_order?: number;
  [key: string]: unknown;
}

export interface Article {
  id?: Id;
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  published_at?: string;
  cover_image_url?: string;
  external_url?: string;
  published?: boolean;
  is_published?: boolean;
  sort_order?: number;
  [key: string]: unknown;
}

export interface Demo {
  id?: Id;
  slug: string;
  name?: string;
  title?: string;
  description?: string;
  status?: string;
  endpoint?: string;
  demo_mode?: boolean;
  is_mock?: boolean;
  published?: boolean;
  sort_order?: number;
  [key: string]: unknown;
}

export interface Service {
  id?: Id;
  title: string;
  slug: string;
  short_description?: string;
  description?: string;
  icon?: string;
  cta_label?: string;
  cta_url?: string;
  published?: boolean;
  display_order?: number;
}

export interface SiteSettings {
  site_name?: string;
  logo?: string;
  favicon?: string;
  profile_image?: string;
  hero_eyebrow?: string;
  hero_title?: string;
  hero_description?: string;
  about_title?: string;
  about_description?: string;
  contact_email?: string;
  linkedin_url?: string;
  github_url?: string;
  resume_url?: string;
  cv_url?: string;
  default_og_image?: string;
  footer_text?: string;
}

export interface HomeContent {
  projects: Project[];
  featured_projects: Project[];
  experiences: Experience[];
  skills: Skill[];
  certifications: Certification[];
  services: Service[];
  settings: SiteSettings | null;
  articles: Article[];
}

export interface User {
  id?: Id;
  name?: string;
  email?: string;
  username?: string;
  [key: string]: unknown;
}

export interface MessageRecord {
  id: Id;
  name?: string;
  email?: string;
  company?: string;
  subject?: string;
  project_type?: string;
  budget_range?: string;
  timeline?: string;
  message?: string;
  status?: string;
  created_at?: string;
  [key: string]: unknown;
}

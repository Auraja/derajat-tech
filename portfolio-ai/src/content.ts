import type { Demo, HomeContent, Project } from './types';

export const fallbackProjects: Project[] = [
  {
    id: 'fallback-rag',
    slug: 'enterprise-knowledge-rag',
    title: 'Enterprise Knowledge RAG',
    summary: 'An applied retrieval architecture for grounded answers across internal documents and operational knowledge.',
    category: 'Generative AI · RAG',
    year: '2025',
    role: 'AI Solution Architect',
    problem: 'Teams need fast answers from fragmented source material without losing traceability.',
    context: 'Internal documents vary in format, freshness, access scope, and terminology.',
    approach: 'Document ingestion, semantic chunking, hybrid retrieval, reranking, structured prompting, and citation-first output.',
    architecture: 'Connectors → parsing → embeddings/index → retrieval and reranking → LLM orchestration → cited interface.',
    evaluation: 'Retrieval relevance, answer faithfulness, citation coverage, latency, and task completion.',
    results: 'A practical blueprint for testing value and risks before production rollout.',
    impact: 'Shortens knowledge discovery while keeping source evidence visible to users.',
    technologies: ['LLM', 'RAG', 'Vector Search', 'Evaluation'],
    featured: true,
    published: true,
    sort_order: 1,
  },
  {
    id: 'fallback-agent',
    slug: 'ai-workflow-agent',
    title: 'AI Workflow Agent',
    summary: 'A tool-using agent architecture for reliable multi-step operational automation.',
    category: 'AI Agents · Automation',
    year: '2025',
    role: 'AI Engineer',
    technologies: ['Agents', 'Tool Use', 'APIs', 'Observability'],
    featured: true,
    published: true,
    sort_order: 2,
  },
];

export const fallbackHome: HomeContent = {
  projects: fallbackProjects,
  featured_projects: fallbackProjects.filter((project) => project.featured),
  services: [],
  experiences: [
    {
      id: 'exp-1',
      organization: 'Applied AI Consulting & Engineering',
      role: 'AI Engineer and Solutions Consultant',
      period: 'Current',
      description: 'Translating business and research needs into practical AI systems, proof-of-concepts, architecture, and implementation roadmaps.',
      highlights: ['AI opportunity assessment', 'Technical architecture', 'Proof-of-concept delivery'],
    },
    {
      id: 'exp-2',
      organization: 'Professional AI Education',
      role: 'Trainer and Curriculum Developer',
      period: '35+ programs',
      description: 'Designing and delivering applied AI, machine learning, data science, and generative AI learning experiences.',
    },
  ],
  skills: [
    { id: 's1', name: 'Generative AI & LLM Systems', category: 'AI Engineering' },
    { id: 's2', name: 'AI Agents & RAG', category: 'AI Engineering' },
    { id: 's3', name: 'Machine Learning & Deep Learning', category: 'Modeling' },
    { id: 's4', name: 'Computer Vision', category: 'Modeling' },
    { id: 's5', name: 'AI Solution Architecture', category: 'Architecture' },
    { id: 's6', name: 'Data Science & Automation', category: 'Engineering' },
  ],
  certifications: [
    { id: 'c1', name: 'Applied AI Engineering', issuer: 'Professional practice', issued_at: 'Ongoing' },
    { id: 'c2', name: 'Machine Learning & Data Science', issuer: 'Continuous professional development', issued_at: 'Ongoing' },
  ],
  credentials: [],
  site_settings: null,
  articles: [
    { id: 'a1', slug: 'evaluating-practical-rag-systems', title: 'Evaluating Practical RAG Systems', excerpt: 'A field guide to retrieval quality, grounded generation, and useful evaluation signals.', published_at: '2026-01-15' },
    { id: 'a2', slug: 'designing-responsible-ai-demos', title: 'Designing Responsible AI Demos', excerpt: 'How to communicate model limits, confidence, and demo-mode behavior clearly.', published_at: '2025-11-08' },
  ],
};

export const fallbackDemos: Demo[] = [];

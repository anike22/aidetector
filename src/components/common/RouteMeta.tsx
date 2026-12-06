import { useLocation } from 'react-router-dom';
import PageMeta from './PageMeta';
import pageDescriptions from '@/data/public-page-descriptions.json';

const dedicatedDescriptions: Record<string, string> = pageDescriptions;

const routeMetadata: Record<string, { title: string; description: string; schemas?: Record<string, unknown>[] }> = {
  '/login': {
    title: 'Log In to AIDetector.cx | AI Detector & Content Integrity Tools',
    description: 'Log in to your AIDetector.cx account to access AI detection, humanization, plagiarism checking, saved results and team workspaces.',
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Log In to AIDetector.cx',
        description: 'Sign in to access AIDetector.cx AI detection and content integrity tools.',
        url: 'https://aidetector.cx/login',
        isPartOf: { '@type': 'WebSite', name: 'AIDetector.cx', url: 'https://aidetector.cx/' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' },
          { '@type': 'ListItem', position: 2, name: 'Log In', item: 'https://aidetector.cx/login' },
        ],
      },
    ],
  },
  '/essay-studio': {
    title: 'Essay Studio: Plan, Write & Improve Academic Essays | AIDetector.cx',
    description: 'Plan, outline, write, verify, improve and cite academic essays with AIDetector.cx Essay Studio. Start with structured academic writing templates.',
  },
  '/essay-studio/templates': {
    title: 'Essay Templates: 12 Structured Academic Essay Examples | AIDetector.cx',
    description: 'Browse 12 structured academic essay templates, including argumentative, analytical, research, reflective and scholarship essays. Preview outlines before you start writing.',
  },
  '/reports/shared': {
    title: 'Shared AI Detection Reports & Team Collaboration | AIDetector.cx',
    description: 'Organize AI detection, humanization, and plagiarism reports in a team workspace. Discuss findings with comments and manage report approvals in AIDetector.cx.',
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Shared AI Detection Reports & Team Collaboration',
        description: 'A workspace feature for organizing AI detection, humanization, and plagiarism reports, discussing findings, and managing approvals.',
        url: 'https://aidetector.cx/reports/shared',
        isPartOf: { '@type': 'WebSite', name: 'AIDetector.cx', url: 'https://aidetector.cx/' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' },
          { '@type': 'ListItem', position: 2, name: 'Shared Reports', item: 'https://aidetector.cx/reports/shared' },
        ],
      },
    ],
  },
};

export default function RouteMeta({ name }: { name: string }) {
  const { pathname } = useLocation();
  const metadata = routeMetadata[pathname];
  return <PageMeta
    title={metadata?.title || `${name} | AIDetector.cx`}
    description={dedicatedDescriptions[pathname] || metadata?.description || `${name}. Explore AIDetector.cx tools, guidance and resources for content integrity.`}
    canonicalUrl={`https://aidetector.cx${pathname}`}
    schemas={metadata?.schemas || []}
  />;
}

import { DomainConfig } from '../types';

export const DOMAINS: DomainConfig[] = [
  {
    id: 'career',
    name: 'Career',
    icon: '💼',
    color: '#6366f1',
    description: 'Professional growth, skills, and career milestones',
  },
  {
    id: 'health',
    name: 'Health',
    icon: '💪',
    color: '#22c55e',
    description: 'Physical fitness, nutrition, and well-being',
  },
  {
    id: 'finance',
    name: 'Finance',
    icon: '💰',
    color: '#eab308',
    description: 'Financial goals, savings, and investments',
  },
  {
    id: 'relationships',
    name: 'Relationships',
    icon: '❤️',
    color: '#ef4444',
    description: 'Family, friends, and social connections',
  },
  {
    id: 'learning',
    name: 'Learning',
    icon: '📚',
    color: '#3b82f6',
    description: 'Education, courses, and knowledge acquisition',
  },
  {
    id: 'creativity',
    name: 'Creativity',
    icon: '🎨',
    color: '#a855f7',
    description: 'Art, music, writing, and creative expression',
  },
  {
    id: 'mindfulness',
    name: 'Mindfulness',
    icon: '🧘',
    color: '#14b8a6',
    description: 'Meditation, journaling, and mental health',
  },
];

export function getDomainConfig(id: string): DomainConfig {
  return DOMAINS.find((d) => d.id === id) || DOMAINS[0];
}

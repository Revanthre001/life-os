export type LifeDomain =
  | 'career'
  | 'health'
  | 'finance'
  | 'relationships'
  | 'learning'
  | 'creativity'
  | 'mindfulness';

export interface DomainConfig {
  id: LifeDomain;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export type QuestDifficulty = 'trivial' | 'easy' | 'medium' | 'hard' | 'legendary';
export type QuestStatus = 'active' | 'completed' | 'failed' | 'archived';
export type QuestType = 'daily' | 'weekly' | 'milestone' | 'epic';

export interface Quest {
  id: string;
  title: string;
  description: string;
  domain: LifeDomain;
  difficulty: QuestDifficulty;
  type: QuestType;
  status: QuestStatus;
  xpReward: number;
  createdAt: string;
  completedAt?: string;
  dueDate?: string;
  subtasks: Subtask[];
  streakCount: number;
  tags: string[];
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Skill {
  id: string;
  name: string;
  domain: LifeDomain;
  level: number;
  currentXp: number;
  xpToNextLevel: number;
  totalXp: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  domain: LifeDomain | 'general';
  unlockedAt?: string;
  condition: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface DailyLog {
  date: string;
  xpEarned: number;
  questsCompleted: number;
  domains: Partial<Record<LifeDomain, number>>;
  mood?: number;
  note?: string;
}

export interface PlayerStats {
  level: number;
  totalXp: number;
  currentXp: number;
  xpToNextLevel: number;
  title: string;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string;
  questsCompleted: number;
  questsFailed: number;
  joinedAt: string;
}

export interface LifeOSState {
  player: PlayerStats;
  quests: Quest[];
  skills: Skill[];
  achievements: Achievement[];
  dailyLogs: DailyLog[];
  selectedDomain: LifeDomain | 'all';
  activeView: 'dashboard' | 'quests' | 'skills' | 'achievements' | 'journal' | 'claude';
}

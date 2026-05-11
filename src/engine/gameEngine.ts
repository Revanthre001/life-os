import { QuestDifficulty, PlayerStats } from '../types';

const XP_TABLE: Record<QuestDifficulty, number> = {
  trivial: 10,
  easy: 25,
  medium: 50,
  hard: 100,
  legendary: 250,
};

const TITLES = [
  'Newcomer',        // 0
  'Apprentice',      // 1
  'Initiate',        // 2
  'Journeyman',      // 3
  'Adept',           // 4
  'Expert',          // 5
  'Veteran',         // 6
  'Master',          // 7
  'Grandmaster',     // 8
  'Legend',          // 9
  'Mythic',          // 10
  'Transcendent',    // 11
  'Ascendant',       // 12
  'Eternal',         // 13
  'Godlike',         // 14
  'Omniscient',      // 15+
];

export function getXpForDifficulty(difficulty: QuestDifficulty): number {
  return XP_TABLE[difficulty];
}

export function xpRequiredForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level));
}

export function getTitleForLevel(level: number): string {
  return TITLES[Math.min(level, TITLES.length - 1)];
}

export function calculateLevel(totalXp: number): { level: number; currentXp: number; xpToNextLevel: number } {
  let level = 0;
  let remaining = totalXp;

  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level++;
  }

  return {
    level,
    currentXp: remaining,
    xpToNextLevel: xpRequiredForLevel(level),
  };
}

export function addXpToPlayer(player: PlayerStats, xp: number): PlayerStats {
  const newTotalXp = player.totalXp + xp;
  const { level, currentXp, xpToNextLevel } = calculateLevel(newTotalXp);

  return {
    ...player,
    totalXp: newTotalXp,
    level,
    currentXp,
    xpToNextLevel,
    title: getTitleForLevel(level),
  };
}

export function checkStreak(player: PlayerStats): PlayerStats {
  const today = new Date().toISOString().split('T')[0];
  const lastActive = player.lastActiveDate;

  if (!lastActive) {
    return { ...player, streakDays: 1, lastActiveDate: today };
  }

  const lastDate = new Date(lastActive);
  const todayDate = new Date(today);
  const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return player;
  if (diffDays === 1) {
    const newStreak = player.streakDays + 1;
    return {
      ...player,
      streakDays: newStreak,
      longestStreak: Math.max(newStreak, player.longestStreak),
      lastActiveDate: today,
    };
  }

  return { ...player, streakDays: 1, lastActiveDate: today };
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getStreakBonus(streakDays: number): number {
  if (streakDays >= 30) return 2.0;
  if (streakDays >= 14) return 1.5;
  if (streakDays >= 7) return 1.25;
  if (streakDays >= 3) return 1.1;
  return 1.0;
}

export function getDomainEmoji(domain: string): string {
  const emojis: Record<string, string> = {
    career: '💼',
    health: '💪',
    finance: '💰',
    relationships: '❤️',
    learning: '📚',
    creativity: '🎨',
    mindfulness: '🧘',
  };
  return emojis[domain] || '⭐';
}

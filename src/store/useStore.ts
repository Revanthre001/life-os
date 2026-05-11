import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  LifeOSState,
  Quest,
  LifeDomain,
  QuestDifficulty,
  QuestType,
  Skill,
  Achievement,
  DailyLog,
} from '../types';
import {
  generateId,
  getXpForDifficulty,
  addXpToPlayer,
  checkStreak,
  getStreakBonus,
  calculateLevel,
  getTitleForLevel,
} from '../engine/gameEngine';
import { ACHIEVEMENT_TEMPLATES } from '../engine/achievements';
import { DOMAINS } from '../engine/domains';
import { saveToCloud, loadFromCloud } from '../lib/cloudSync';

function createInitialSkills(): Skill[] {
  return DOMAINS.map((d) => ({
    id: d.id,
    name: d.name,
    domain: d.id,
    level: 0,
    currentXp: 0,
    xpToNextLevel: 100,
    totalXp: 0,
  }));
}

function createInitialAchievements(): Achievement[] {
  return ACHIEVEMENT_TEMPLATES.map((a) => ({ ...a }));
}

interface LifeOSActions {
  addQuest: (quest: Omit<Quest, 'id' | 'createdAt' | 'subtasks' | 'streakCount' | 'status'> & { subtasks?: { title: string }[] }) => void;
  completeQuest: (questId: string) => void;
  failQuest: (questId: string) => void;
  deleteQuest: (questId: string) => void;
  toggleSubtask: (questId: string, subtaskId: string) => void;
  setView: (view: LifeOSState['activeView']) => void;
  setDomain: (domain: LifeDomain | 'all') => void;
  addDailyLog: (log: Omit<DailyLog, 'date'>) => void;
  checkAndUnlockAchievements: () => void;
  resetGame: () => void;
  syncToCloud: (userId: string) => Promise<boolean>;
  loadFromCloudAction: (userId: string) => Promise<boolean>;
}

const initialState: LifeOSState = {
  player: {
    level: 0,
    totalXp: 0,
    currentXp: 0,
    xpToNextLevel: 100,
    title: 'Newcomer',
    streakDays: 0,
    longestStreak: 0,
    lastActiveDate: '',
    questsCompleted: 0,
    questsFailed: 0,
    joinedAt: new Date().toISOString(),
  },
  quests: [],
  skills: createInitialSkills(),
  achievements: createInitialAchievements(),
  dailyLogs: [],
  selectedDomain: 'all',
  activeView: 'dashboard',
};

export const useStore = create<LifeOSState & LifeOSActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      addQuest: (questData) => {
        const xpReward = questData.xpReward || getXpForDifficulty(questData.difficulty);
        const quest: Quest = {
          ...questData,
          id: generateId(),
          createdAt: new Date().toISOString(),
          status: 'active',
          xpReward,
          subtasks: (questData.subtasks || []).map((s) => ({
            id: generateId(),
            title: s.title,
            completed: false,
          })),
          streakCount: 0,
          tags: questData.tags || [],
        };

        set((state) => ({
          quests: [quest, ...state.quests],
          player: checkStreak(state.player),
        }));
      },

      completeQuest: (questId) => {
        const state = get();
        const quest = state.quests.find((q) => q.id === questId);
        if (!quest || quest.status !== 'active') return;

        const streakBonus = getStreakBonus(state.player.streakDays);
        const xpEarned = Math.floor(quest.xpReward * streakBonus);
        const newPlayer = addXpToPlayer(
          { ...state.player, questsCompleted: state.player.questsCompleted + 1 },
          xpEarned
        );

        const skill = state.skills.find((s) => s.domain === quest.domain);
        let newSkills = state.skills;
        if (skill) {
          const newTotalXp = skill.totalXp + xpEarned;
          const skillCalc = calculateLevel(newTotalXp);
          newSkills = state.skills.map((s) =>
            s.domain === quest.domain
              ? {
                  ...s,
                  totalXp: newTotalXp,
                  level: skillCalc.level,
                  currentXp: skillCalc.currentXp,
                  xpToNextLevel: skillCalc.xpToNextLevel,
                }
              : s
          );
        }

        const today = new Date().toISOString().split('T')[0];
        const existingLog = state.dailyLogs.find((l) => l.date === today);
        let newLogs: DailyLog[];
        if (existingLog) {
          newLogs = state.dailyLogs.map((l) =>
            l.date === today
              ? {
                  ...l,
                  xpEarned: l.xpEarned + xpEarned,
                  questsCompleted: l.questsCompleted + 1,
                  domains: {
                    ...l.domains,
                    [quest.domain]: (l.domains[quest.domain] || 0) + xpEarned,
                  },
                }
              : l
          );
        } else {
          newLogs = [
            ...state.dailyLogs,
            {
              date: today,
              xpEarned,
              questsCompleted: 1,
              domains: { [quest.domain]: xpEarned },
            },
          ];
        }

        set({
          quests: state.quests.map((q) =>
            q.id === questId
              ? { ...q, status: 'completed', completedAt: new Date().toISOString() }
              : q
          ),
          player: checkStreak(newPlayer),
          skills: newSkills,
          dailyLogs: newLogs,
        });

        setTimeout(() => get().checkAndUnlockAchievements(), 100);
      },

      failQuest: (questId) => {
        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === questId ? { ...q, status: 'failed' } : q
          ),
          player: { ...state.player, questsFailed: state.player.questsFailed + 1 },
        }));
      },

      deleteQuest: (questId) => {
        set((state) => ({
          quests: state.quests.filter((q) => q.id !== questId),
        }));
      },

      toggleSubtask: (questId, subtaskId) => {
        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === questId
              ? {
                  ...q,
                  subtasks: q.subtasks.map((s) =>
                    s.id === subtaskId ? { ...s, completed: !s.completed } : s
                  ),
                }
              : q
          ),
        }));
      },

      setView: (view) => set({ activeView: view }),
      setDomain: (domain) => set({ selectedDomain: domain }),

      addDailyLog: (logData) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const existing = state.dailyLogs.find((l) => l.date === today);
          if (existing) {
            return {
              dailyLogs: state.dailyLogs.map((l) =>
                l.date === today ? { ...l, ...logData, date: today } : l
              ),
            };
          }
          return {
            dailyLogs: [...state.dailyLogs, { ...logData, date: today }],
          };
        });
      },

      checkAndUnlockAchievements: () => {
        const state = get();
        const { player, quests, achievements } = state;
        const completedQuests = quests.filter((q) => q.status === 'completed');

        const domainCounts: Partial<Record<LifeDomain, number>> = {};
        completedQuests.forEach((q) => {
          domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
        });

        const allDomainsHaveQuest = DOMAINS.every(
          (d) => (domainCounts[d.id] || 0) > 0
        );
        const hasHardQuest = completedQuests.some((q) => q.difficulty === 'hard');
        const hasLegendaryQuest = completedQuests.some((q) => q.difficulty === 'legendary');

        const newAchievements = achievements.map((a) => {
          if (a.unlockedAt) return a;

          let unlocked = false;
          if (a.condition === 'allDomains') unlocked = allDomainsHaveQuest;
          else if (a.condition === 'hardQuestCompleted') unlocked = hasHardQuest;
          else if (a.condition === 'legendaryQuestCompleted') unlocked = hasLegendaryQuest;
          else if (a.condition.startsWith('questsCompleted')) {
            const n = parseInt(a.condition.split('>= ')[1]);
            unlocked = player.questsCompleted >= n;
          } else if (a.condition.startsWith('streakDays')) {
            const n = parseInt(a.condition.split('>= ')[1]);
            unlocked = player.streakDays >= n;
          } else if (a.condition.startsWith('level')) {
            const n = parseInt(a.condition.split('>= ')[1]);
            unlocked = player.level >= n;
          } else if (a.condition.startsWith('domainQuests.')) {
            const parts = a.condition.split('.');
            const domain = parts[1].split(' ')[0] as LifeDomain;
            const n = parseInt(a.condition.split('>= ')[1]);
            unlocked = (domainCounts[domain] || 0) >= n;
          }

          return unlocked ? { ...a, unlockedAt: new Date().toISOString() } : a;
        });

        set({ achievements: newAchievements });
      },

      resetGame: () => {
        set({
          ...initialState,
          player: { ...initialState.player, joinedAt: new Date().toISOString() },
          skills: createInitialSkills(),
          achievements: createInitialAchievements(),
        });
      },

      syncToCloud: async (userId: string) => {
        const state = get();
        return saveToCloud(userId, {
          player: state.player,
          quests: state.quests,
          skills: state.skills,
          achievements: state.achievements,
          dailyLogs: state.dailyLogs,
        });
      },

      loadFromCloudAction: async (userId: string) => {
        const cloudData = await loadFromCloud(userId);
        if (!cloudData) return false;
        set({
          player: cloudData.player,
          quests: cloudData.quests,
          skills: cloudData.skills,
          achievements: cloudData.achievements,
          dailyLogs: cloudData.dailyLogs,
        });
        return true;
      },
    }),
    {
      name: 'life-os-storage',
    }
  )
);

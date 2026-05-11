import { useStore } from '../store/useStore';
import { DOMAINS, getDomainConfig } from '../engine/domains';
import { getStreakBonus } from '../engine/gameEngine';
import {
  Flame,
  TrendingUp,
  Target,
  Award,
  Zap,
  Calendar,
} from 'lucide-react';

export function Dashboard() {
  const { player, quests, skills, achievements, dailyLogs } = useStore();

  const activeQuests = quests.filter((q) => q.status === 'active');
  const completedToday = dailyLogs.find(
    (l) => l.date === new Date().toISOString().split('T')[0]
  );
  const unlockedAchievements = achievements.filter((a) => a.unlockedAt);
  const streakBonus = getStreakBonus(player.streakDays);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const weeklyXp = last7Days.map((date) => {
    const log = dailyLogs.find((l) => l.date === date);
    return { date, xp: log?.xpEarned || 0 };
  });

  const maxWeeklyXp = Math.max(...weeklyXp.map((d) => d.xp), 1);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Command Center</h1>
        <p className="subtitle">Your life at a glance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glow-purple">
          <div className="stat-icon"><Zap size={24} /></div>
          <div className="stat-content">
            <span className="stat-value">{player.totalXp.toLocaleString()}</span>
            <span className="stat-label">Total XP</span>
          </div>
        </div>
        <div className="stat-card glow-orange">
          <div className="stat-icon"><Flame size={24} /></div>
          <div className="stat-content">
            <span className="stat-value">{player.streakDays}</span>
            <span className="stat-label">Day Streak</span>
            {streakBonus > 1 && (
              <span className="stat-bonus">+{Math.round((streakBonus - 1) * 100)}% XP</span>
            )}
          </div>
        </div>
        <div className="stat-card glow-green">
          <div className="stat-icon"><Target size={24} /></div>
          <div className="stat-content">
            <span className="stat-value">{activeQuests.length}</span>
            <span className="stat-label">Active Quests</span>
          </div>
        </div>
        <div className="stat-card glow-blue">
          <div className="stat-icon"><Award size={24} /></div>
          <div className="stat-content">
            <span className="stat-value">{player.questsCompleted}</span>
            <span className="stat-label">Quests Completed</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card weekly-chart">
          <h3><TrendingUp size={18} /> Weekly XP</h3>
          <div className="chart-bars">
            {weeklyXp.map((day) => (
              <div key={day.date} className="chart-bar-container">
                <div
                  className="chart-bar"
                  style={{ height: `${(day.xp / maxWeeklyXp) * 100}%` }}
                />
                <span className="chart-label">
                  {new Date(day.date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' })}
                </span>
                {day.xp > 0 && <span className="chart-value">{day.xp}</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="card domain-overview">
          <h3><Calendar size={18} /> Domain Progress</h3>
          <div className="domain-bars">
            {skills.map((skill) => {
              const config = getDomainConfig(skill.domain);
              const pct = skill.xpToNextLevel > 0
                ? (skill.currentXp / skill.xpToNextLevel) * 100
                : 0;
              return (
                <div key={skill.id} className="domain-bar-row">
                  <span className="domain-label">
                    {config.icon} {config.name}
                  </span>
                  <div className="domain-bar-track">
                    <div
                      className="domain-bar-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: config.color,
                      }}
                    />
                  </div>
                  <span className="domain-level">Lv.{skill.level}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card active-quests-preview">
          <h3><Target size={18} /> Active Quests</h3>
          {activeQuests.length === 0 ? (
            <p className="empty-state">No active quests. Create one to get started!</p>
          ) : (
            <div className="quest-preview-list">
              {activeQuests.slice(0, 5).map((quest) => {
                const config = getDomainConfig(quest.domain);
                const subtaskDone = quest.subtasks.filter((s) => s.completed).length;
                const subtaskTotal = quest.subtasks.length;
                return (
                  <div key={quest.id} className="quest-preview-item">
                    <div
                      className="quest-domain-dot"
                      style={{ backgroundColor: config.color }}
                    />
                    <div className="quest-preview-info">
                      <span className="quest-preview-title">{quest.title}</span>
                      <span className="quest-preview-meta">
                        {config.icon} {quest.difficulty} · +{quest.xpReward} XP
                        {subtaskTotal > 0 && ` · ${subtaskDone}/${subtaskTotal}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card achievements-preview">
          <h3><Award size={18} /> Recent Achievements</h3>
          {unlockedAchievements.length === 0 ? (
            <p className="empty-state">Complete quests to unlock achievements!</p>
          ) : (
            <div className="achievement-preview-list">
              {unlockedAchievements
                .sort((a, b) => (b.unlockedAt || '').localeCompare(a.unlockedAt || ''))
                .slice(0, 4)
                .map((a) => (
                  <div key={a.id} className={`achievement-badge rarity-${a.rarity}`}>
                    <span className="achievement-icon">{a.icon}</span>
                    <span className="achievement-title">{a.title}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {completedToday && (
        <div className="today-summary">
          <Zap size={16} />
          <span>
            Today: {completedToday.xpEarned} XP earned, {completedToday.questsCompleted} quests
            completed
          </span>
        </div>
      )}
    </div>
  );
}

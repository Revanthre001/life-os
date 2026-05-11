import { useStore } from '../store/useStore';
import { DOMAINS } from '../engine/domains';
import { LifeOSState } from '../types';
import type { User } from '@supabase/supabase-js';
import {
  LayoutDashboard,
  Swords,
  Sparkles,
  Trophy,
  BookOpen,
  Bot,
  Flame,
  Star,
  Cloud,
  CloudOff,
  RefreshCw,
  LogOut,
  Check,
} from 'lucide-react';

const NAV_ITEMS: { view: LifeOSState['activeView']; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { view: 'quests', label: 'Quests', icon: <Swords size={20} /> },
  { view: 'skills', label: 'Skills', icon: <Sparkles size={20} /> },
  { view: 'achievements', label: 'Achievements', icon: <Trophy size={20} /> },
  { view: 'journal', label: 'Journal', icon: <BookOpen size={20} /> },
  { view: 'claude', label: 'AI Coach', icon: <Bot size={20} /> },
];

interface SidebarProps {
  user: User | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSynced: string | null;
  onSync: () => void;
  onSignOut: () => void;
  configured: boolean;
}

export function Sidebar({ user, syncStatus, lastSynced, onSync, onSignOut, configured }: SidebarProps) {
  const { player, activeView, setView, selectedDomain, setDomain } = useStore();

  const xpPercent = player.xpToNextLevel > 0
    ? (player.currentXp / player.xpToNextLevel) * 100
    : 0;

  const syncIcon = {
    idle: <CloudOff size={14} />,
    syncing: <RefreshCw size={14} className="spin" />,
    synced: <Check size={14} />,
    error: <CloudOff size={14} />,
  }[syncStatus];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <Star size={28} className="logo-icon" />
          <span className="logo-text">LIFE OS</span>
        </div>
      </div>

      <div className="player-card">
        <div className="player-level-badge">
          <span className="level-number">{player.level}</span>
        </div>
        <div className="player-info">
          <span className="player-title">{player.title}</span>
          <div className="xp-bar-container">
            <div className="xp-bar" style={{ width: `${xpPercent}%` }} />
          </div>
          <span className="xp-text">
            {player.currentXp} / {player.xpToNextLevel} XP
          </span>
        </div>
        {player.streakDays > 0 && (
          <div className="streak-badge">
            <Flame size={14} />
            <span>{player.streakDays}</span>
          </div>
        )}
      </div>

      {configured && user && (
        <div className="sync-status">
          <div className="sync-info">
            <Cloud size={14} />
            <span className="sync-email">{user.email}</span>
          </div>
          <div className="sync-actions">
            <button className="sync-btn" onClick={onSync} title="Force sync">
              {syncIcon}
              <span className="sync-label">
                {syncStatus === 'syncing' ? 'Syncing...' :
                 syncStatus === 'synced' ? `Synced ${lastSynced || ''}` :
                 syncStatus === 'error' ? 'Sync failed' : 'Not synced'}
              </span>
            </button>
            <button className="sync-btn logout-btn" onClick={onSignOut} title="Sign out">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      )}

      <nav className="nav-list">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            className={`nav-item ${activeView === item.view ? 'active' : ''}`}
            onClick={() => setView(item.view)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="domain-filter">
        <h4 className="filter-title">Life Domains</h4>
        <button
          className={`domain-chip ${selectedDomain === 'all' ? 'active' : ''}`}
          onClick={() => setDomain('all')}
        >
          All
        </button>
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            className={`domain-chip ${selectedDomain === d.id ? 'active' : ''}`}
            style={{ '--domain-color': d.color } as React.CSSProperties}
            onClick={() => setDomain(d.id)}
          >
            <span>{d.icon}</span>
            <span>{d.name}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}

import { useState } from 'react';
import { useStore } from '../store/useStore';
import { getDomainConfig } from '../engine/domains';
import { getXpForDifficulty } from '../engine/gameEngine';
import { Quest, QuestDifficulty, QuestType, LifeDomain } from '../types';
import { DOMAINS } from '../engine/domains';
import {
  Plus,
  Check,
  X,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  Filter,
} from 'lucide-react';

const DIFFICULTY_COLORS: Record<QuestDifficulty, string> = {
  trivial: '#94a3b8',
  easy: '#22c55e',
  medium: '#3b82f6',
  hard: '#f59e0b',
  legendary: '#a855f7',
};

export function QuestBoard() {
  const { quests, selectedDomain, addQuest, completeQuest, failQuest, deleteQuest, toggleSubtask } =
    useStore();
  const [showForm, setShowForm] = useState(false);
  const [expandedQuest, setExpandedQuest] = useState<string | null>(null);
  const [filter, setFilter] = useState<'active' | 'completed' | 'failed' | 'all'>('active');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: 'career' as LifeDomain,
    difficulty: 'medium' as QuestDifficulty,
    type: 'milestone' as QuestType,
    subtasks: '',
    dueDate: '',
    tags: '',
  });

  const filteredQuests = quests.filter((q) => {
    const domainMatch = selectedDomain === 'all' || q.domain === selectedDomain;
    const statusMatch = filter === 'all' || q.status === filter;
    return domainMatch && statusMatch;
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subtasks = formData.subtasks
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title) => ({ title }));

    addQuest({
      title: formData.title,
      description: formData.description,
      domain: formData.domain,
      difficulty: formData.difficulty,
      type: formData.type,
      xpReward: getXpForDifficulty(formData.difficulty),
      dueDate: formData.dueDate || undefined,
      subtasks,
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });

    setFormData({
      title: '',
      description: '',
      domain: 'career',
      difficulty: 'medium',
      type: 'milestone',
      subtasks: '',
      dueDate: '',
      tags: '',
    });
    setShowForm(false);
  }

  return (
    <div className="quest-board">
      <div className="page-header">
        <div>
          <h1>Quest Board</h1>
          <p className="subtitle">Your missions and goals</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} />
          New Quest
        </button>
      </div>

      {showForm && (
        <form className="quest-form card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Quest Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="What's your quest?"
                required
              />
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your quest..."
                rows={2}
              />
            </div>
            <div className="form-group">
              <label>Domain</label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value as LifeDomain })}
              >
                {DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.icon} {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({ ...formData, difficulty: e.target.value as QuestDifficulty })
                }
              >
                <option value="trivial">Trivial (+10 XP)</option>
                <option value="easy">Easy (+25 XP)</option>
                <option value="medium">Medium (+50 XP)</option>
                <option value="hard">Hard (+100 XP)</option>
                <option value="legendary">Legendary (+250 XP)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as QuestType })
                }
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="milestone">Milestone</option>
                <option value="epic">Epic</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date (optional)</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
            <div className="form-group full-width">
              <label>Subtasks (one per line)</label>
              <textarea
                value={formData.subtasks}
                onChange={(e) => setFormData({ ...formData, subtasks: e.target.value })}
                placeholder="Break it down into steps..."
                rows={3}
              />
            </div>
            <div className="form-group full-width">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="focus, priority, sprint..."
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Create Quest
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="quest-filters">
        <Filter size={16} />
        {(['active', 'completed', 'failed', 'all'] as const).map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="quest-list">
        {filteredQuests.length === 0 ? (
          <div className="empty-state card">
            <p>No quests found. Create your first quest to begin your journey!</p>
          </div>
        ) : (
          filteredQuests.map((quest) => {
            const config = getDomainConfig(quest.domain);
            const isExpanded = expandedQuest === quest.id;
            const subtaskDone = quest.subtasks.filter((s) => s.completed).length;

            return (
              <div
                key={quest.id}
                className={`quest-card card quest-${quest.status}`}
                style={{ '--quest-color': config.color } as React.CSSProperties}
              >
                <div className="quest-header" onClick={() => setExpandedQuest(isExpanded ? null : quest.id)}>
                  <div className="quest-left">
                    <div
                      className="quest-difficulty-badge"
                      style={{ backgroundColor: DIFFICULTY_COLORS[quest.difficulty] }}
                    >
                      {quest.difficulty}
                    </div>
                    <div className="quest-main">
                      <h4 className="quest-title">{quest.title}</h4>
                      <div className="quest-meta">
                        <span>{config.icon} {config.name}</span>
                        <span><Zap size={12} /> +{quest.xpReward} XP</span>
                        <span className="quest-type-badge">{quest.type}</span>
                        {quest.dueDate && (
                          <span><Clock size={12} /> {quest.dueDate}</span>
                        )}
                        {quest.subtasks.length > 0 && (
                          <span>{subtaskDone}/{quest.subtasks.length} tasks</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="quest-actions">
                    {quest.status === 'active' && (
                      <>
                        <button
                          className="btn btn-sm btn-success"
                          onClick={(e) => { e.stopPropagation(); completeQuest(quest.id); }}
                          title="Complete"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={(e) => { e.stopPropagation(); failQuest(quest.id); }}
                          title="Fail"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={(e) => { e.stopPropagation(); deleteQuest(quest.id); }}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="quest-details">
                    {quest.description && <p className="quest-description">{quest.description}</p>}
                    {quest.subtasks.length > 0 && (
                      <div className="subtask-list">
                        {quest.subtasks.map((st) => (
                          <label key={st.id} className="subtask-item">
                            <input
                              type="checkbox"
                              checked={st.completed}
                              onChange={() => toggleSubtask(quest.id, st.id)}
                              disabled={quest.status !== 'active'}
                            />
                            <span className={st.completed ? 'completed' : ''}>{st.title}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    {quest.tags.length > 0 && (
                      <div className="quest-tags">
                        {quest.tags.map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

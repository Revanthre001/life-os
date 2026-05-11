import { useState } from 'react';
import { useStore } from '../store/useStore';
import { BookOpen, Smile, Meh, Frown, Heart, Zap } from 'lucide-react';

const MOODS = [
  { value: 5, icon: <Heart size={24} />, label: 'Amazing' },
  { value: 4, icon: <Smile size={24} />, label: 'Good' },
  { value: 3, icon: <Meh size={24} />, label: 'Okay' },
  { value: 2, icon: <Frown size={24} />, label: 'Low' },
  { value: 1, icon: <Frown size={24} />, label: 'Rough' },
];

export function Journal() {
  const { dailyLogs, addDailyLog } = useStore();
  const [mood, setMood] = useState<number>(3);
  const [note, setNote] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const todayLog = dailyLogs.find((l) => l.date === today);

  function handleSave() {
    addDailyLog({
      xpEarned: todayLog?.xpEarned || 0,
      questsCompleted: todayLog?.questsCompleted || 0,
      domains: todayLog?.domains || {},
      mood,
      note,
    });
    setNote('');
  }

  const sortedLogs = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="journal-page">
      <div className="page-header">
        <h1>Journal</h1>
        <p className="subtitle">Reflect on your journey</p>
      </div>

      <div className="card journal-entry-form">
        <h3><BookOpen size={18} /> Today's Reflection</h3>

        <div className="mood-selector">
          <label>How are you feeling?</label>
          <div className="mood-options">
            {MOODS.map((m) => (
              <button
                key={m.value}
                className={`mood-btn ${mood === m.value ? 'selected' : ''}`}
                onClick={() => setMood(m.value)}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Notes & Reflections</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What happened today? What did you learn? What are you grateful for?"
            rows={4}
          />
        </div>

        <button className="btn btn-primary" onClick={handleSave}>
          Save Entry
        </button>
      </div>

      <div className="journal-timeline">
        <h3>Past Entries</h3>
        {sortedLogs.length === 0 ? (
          <p className="empty-state">No journal entries yet. Start logging your journey!</p>
        ) : (
          sortedLogs.map((log) => {
            const moodInfo = MOODS.find((m) => m.value === log.mood);
            return (
              <div key={log.date} className="journal-entry card">
                <div className="journal-entry-header">
                  <span className="journal-date">
                    {new Date(log.date + 'T12:00:00').toLocaleDateString('en', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  {moodInfo && (
                    <span className="journal-mood">
                      {moodInfo.icon} {moodInfo.label}
                    </span>
                  )}
                </div>
                <div className="journal-stats">
                  <span><Zap size={14} /> {log.xpEarned} XP</span>
                  <span>{log.questsCompleted} quests</span>
                </div>
                {log.note && <p className="journal-note">{log.note}</p>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

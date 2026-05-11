import { useStore } from '../store/useStore';
import { Trophy, Lock } from 'lucide-react';

const RARITY_LABELS: Record<string, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export function Achievements() {
  const { achievements } = useStore();
  const unlocked = achievements.filter((a) => a.unlockedAt);
  const locked = achievements.filter((a) => !a.unlockedAt);

  return (
    <div className="achievements-page">
      <div className="page-header">
        <h1>Achievements</h1>
        <p className="subtitle">
          {unlocked.length} / {achievements.length} unlocked
        </p>
      </div>

      <div className="achievement-progress-bar">
        <div
          className="achievement-progress-fill"
          style={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
        />
      </div>

      {unlocked.length > 0 && (
        <section>
          <h2 className="section-title"><Trophy size={20} /> Unlocked</h2>
          <div className="achievements-grid">
            {unlocked.map((a) => (
              <div key={a.id} className={`achievement-card card unlocked rarity-${a.rarity}`}>
                <span className="achievement-big-icon">{a.icon}</span>
                <h4>{a.title}</h4>
                <p>{a.description}</p>
                <span className={`rarity-badge ${a.rarity}`}>
                  {RARITY_LABELS[a.rarity]}
                </span>
                {a.unlockedAt && (
                  <span className="unlock-date">
                    {new Date(a.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {locked.length > 0 && (
        <section>
          <h2 className="section-title"><Lock size={20} /> Locked</h2>
          <div className="achievements-grid">
            {locked.map((a) => (
              <div key={a.id} className={`achievement-card card locked rarity-${a.rarity}`}>
                <span className="achievement-big-icon locked-icon">?</span>
                <h4>{a.title}</h4>
                <p>{a.description}</p>
                <span className={`rarity-badge ${a.rarity}`}>
                  {RARITY_LABELS[a.rarity]}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

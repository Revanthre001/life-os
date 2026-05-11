import { useStore } from '../store/useStore';
import { getDomainConfig } from '../engine/domains';
import { Sparkles } from 'lucide-react';

export function SkillTree() {
  const { skills, quests } = useStore();

  return (
    <div className="skill-tree">
      <div className="page-header">
        <h1>Skill Tree</h1>
        <p className="subtitle">Your abilities across all life domains</p>
      </div>

      <div className="skills-grid">
        {skills.map((skill) => {
          const config = getDomainConfig(skill.domain);
          const pct =
            skill.xpToNextLevel > 0
              ? (skill.currentXp / skill.xpToNextLevel) * 100
              : 0;
          const domainQuests = quests.filter(
            (q) => q.domain === skill.domain && q.status === 'completed'
          ).length;

          return (
            <div
              key={skill.id}
              className="skill-card card"
              style={{ '--skill-color': config.color } as React.CSSProperties}
            >
              <div className="skill-header">
                <span className="skill-emoji">{config.icon}</span>
                <div>
                  <h3>{config.name}</h3>
                  <p className="skill-desc">{config.description}</p>
                </div>
              </div>

              <div className="skill-level-display">
                <div className="skill-level-ring" style={{ '--pct': `${pct}%`, '--color': config.color } as React.CSSProperties}>
                  <span className="skill-level-number">{skill.level}</span>
                </div>
                <span className="skill-level-label">Level</span>
              </div>

              <div className="skill-progress">
                <div className="skill-xp-bar">
                  <div
                    className="skill-xp-fill"
                    style={{ width: `${pct}%`, backgroundColor: config.color }}
                  />
                </div>
                <div className="skill-xp-text">
                  <span>{skill.currentXp} / {skill.xpToNextLevel} XP</span>
                  <span>{skill.totalXp} total</span>
                </div>
              </div>

              <div className="skill-stats">
                <div className="skill-stat">
                  <Sparkles size={14} />
                  <span>{domainQuests} quests completed</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

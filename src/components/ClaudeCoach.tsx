import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { getDomainConfig } from '../engine/domains';
import { Bot, Send, Sparkles, Target, TrendingUp, RotateCcw, Key } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

function buildSystemPrompt(state: ReturnType<typeof useStore.getState>) {
  const { player, quests, skills } = state;
  const activeQuests = quests.filter((q) => q.status === 'active');
  const completedQuests = quests.filter((q) => q.status === 'completed');
  const failedQuests = quests.filter((q) => q.status === 'failed');

  const skillSummary = skills
    .map((s) => `${getDomainConfig(s.domain).icon} ${s.name}: Level ${s.level} (${s.totalXp} XP)`)
    .join('\n');

  const activeQuestList = activeQuests
    .slice(0, 10)
    .map((q) => `- ${q.title} (${q.domain}, ${q.difficulty}, +${q.xpReward}XP)`)
    .join('\n');

  return `You are an AI Life Coach integrated into Life OS — a gamified personal development app. You have access to the user's full game state and should use it to provide personalized, actionable advice.

PLAYER STATUS:
- Level: ${player.level} (${player.title})
- Total XP: ${player.totalXp}
- Streak: ${player.streakDays} days (longest: ${player.longestStreak})
- Quests Completed: ${player.questsCompleted}
- Quests Failed: ${player.questsFailed}

SKILL LEVELS:
${skillSummary}

ACTIVE QUESTS (${activeQuests.length}):
${activeQuestList || 'None'}

RECENT COMPLETIONS: ${completedQuests.length} total
FAILURES: ${failedQuests.length} total

YOUR ROLE:
1. Celebrate wins and progress
2. Identify weak areas and suggest quests to balance growth
3. Help reroute when life changes happen
4. Suggest specific, actionable quests with difficulty ratings
5. Keep the user motivated with game-like language
6. Be direct, warm, and strategic
7. When suggesting quests, format them as:
   🎯 Quest: [title] | Domain: [domain] | Difficulty: [level] | XP: [amount]

Respond conversationally but always be actionable. You're not just a chatbot — you're the user's strategic life advisor.`;
}

export function ClaudeCoach() {
  const store = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('claude-api-key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!localStorage.getItem('claude-api-key'));
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function saveApiKey() {
    localStorage.setItem('claude-api-key', apiKey);
    setShowKeyInput(false);
  }

  async function sendMessage(userMessage?: string) {
    const msg = userMessage || input.trim();
    if (!msg || loading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: msg }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    if (!apiKey) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content:
            "I need an API key to connect to Claude. Click the key icon above to add your Anthropic API key. You can get one at console.anthropic.com.",
        },
      ]);
      setLoading(false);
      return;
    }

    try {
      const systemPrompt = buildSystemPrompt(useStore.getState());
      const apiMessages = newMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: systemPrompt,
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const assistantMsg = data.content[0]?.text || 'No response received.';

      setMessages([...newMessages, { role: 'assistant', content: assistantMsg }]);
    } catch (err: any) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Connection error: ${err.message}. Make sure your API key is valid.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const quickPrompts = [
    { icon: <Target size={14} />, label: 'Suggest quests', prompt: 'Based on my current progress, suggest 3-5 new quests I should take on to level up balanced across my weakest domains.' },
    { icon: <TrendingUp size={14} />, label: 'Analyze progress', prompt: 'Analyze my overall progress. What are my strengths? Where am I falling behind? What should I focus on this week?' },
    { icon: <Sparkles size={14} />, label: 'Life review', prompt: 'Give me a comprehensive life review. Rate each of my life domains, identify patterns, and create a strategic plan for the next 30 days.' },
    { icon: <RotateCcw size={14} />, label: 'Reroute', prompt: "I'm going through some changes in my life. Help me reroute my goals and suggest adjustments to my current quests and priorities." },
  ];

  return (
    <div className="claude-coach">
      <div className="page-header">
        <div>
          <h1>AI Life Coach</h1>
          <p className="subtitle">Powered by Claude — your strategic life advisor</p>
        </div>
        <button className="btn btn-ghost" onClick={() => setShowKeyInput(!showKeyInput)}>
          <Key size={18} />
        </button>
      </div>

      {showKeyInput && (
        <div className="card api-key-form">
          <p>Enter your Anthropic API key to enable AI coaching:</p>
          <div className="api-key-input-row">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
            />
            <button className="btn btn-primary" onClick={saveApiKey}>
              Save Key
            </button>
          </div>
          <p className="api-key-note">
            Your key is stored locally in your browser only. Get one at console.anthropic.com
          </p>
        </div>
      )}

      <div className="quick-prompts">
        {quickPrompts.map((qp, i) => (
          <button
            key={i}
            className="quick-prompt-btn"
            onClick={() => sendMessage(qp.prompt)}
            disabled={loading}
          >
            {qp.icon}
            <span>{qp.label}</span>
          </button>
        ))}
      </div>

      <div className="chat-container card">
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-welcome">
              <Bot size={48} />
              <h3>Welcome to your AI Life Coach</h3>
              <p>
                I have full context of your Life OS progress. Ask me anything about your goals,
                get quest suggestions, or request a comprehensive life review.
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="message-avatar">
                  <Bot size={18} />
                </div>
              )}
              <div className="message-content">
                <div className="message-text">{msg.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message assistant">
              <div className="message-avatar">
                <Bot size={18} />
              </div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-row">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask your life coach..."
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

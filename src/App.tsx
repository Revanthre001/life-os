import { useStore } from './store/useStore';
import { useAuth } from './hooks/useAuth';
import { useCloudSync } from './hooks/useCloudSync';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { QuestBoard } from './components/QuestBoard';
import { SkillTree } from './components/SkillTree';
import { Achievements } from './components/Achievements';
import { Journal } from './components/Journal';
import { ClaudeCoach } from './components/ClaudeCoach';
import { AuthScreen } from './components/AuthScreen';
import { isSupabaseConfigured } from './lib/supabase';
import './index.css';

function App() {
  const { activeView } = useStore();
  const { user, loading, configured, signOut } = useAuth();
  const { syncStatus, lastSynced, forceSync } = useCloudSync(user);

  if (configured && loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Loading your adventure...</p>
      </div>
    );
  }

  if (configured && !user) {
    return <AuthScreen />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'quests': return <QuestBoard />;
      case 'skills': return <SkillTree />;
      case 'achievements': return <Achievements />;
      case 'journal': return <Journal />;
      case 'claude': return <ClaudeCoach />;
      default: return <Dashboard />;
    }
  };

  return (
    <>
      <Sidebar
        user={user}
        syncStatus={syncStatus}
        lastSynced={lastSynced}
        onSync={forceSync}
        onSignOut={signOut}
        configured={configured}
      />
      <main className="main-content">
        {renderView()}
      </main>
    </>
  );
}

export default App;

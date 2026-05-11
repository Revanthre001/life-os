import { supabase, isSupabaseConfigured } from './supabase';

export interface CloudGameState {
  player: any;
  quests: any[];
  skills: any[];
  achievements: any[];
  dailyLogs: any[];
}

export async function saveToCloud(userId: string, state: CloudGameState): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from('game_state')
    .upsert(
      {
        user_id: userId,
        player: state.player,
        quests: state.quests,
        skills: state.skills,
        achievements: state.achievements,
        daily_logs: state.dailyLogs,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

  if (error) {
    console.error('Cloud save failed:', error);
    return false;
  }
  return true;
}

export async function loadFromCloud(userId: string): Promise<CloudGameState | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from('game_state')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  return {
    player: data.player,
    quests: data.quests,
    skills: data.skills,
    achievements: data.achievements,
    dailyLogs: data.daily_logs,
  };
}

export async function deleteCloudData(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const { error } = await supabase
    .from('game_state')
    .delete()
    .eq('user_id', userId);

  return !error;
}

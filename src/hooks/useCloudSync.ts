import { useEffect, useRef, useCallback, useState } from 'react';
import { useStore } from '../store/useStore';
import type { User } from '@supabase/supabase-js';

export function useCloudSync(user: User | null) {
  const syncToCloud = useStore((s) => s.syncToCloud);
  const loadFromCloudAction = useStore((s) => s.loadFromCloudAction);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (!user || initialLoadDone.current) return;
    initialLoadDone.current = true;

    setSyncStatus('syncing');
    loadFromCloudAction(user.id).then((loaded) => {
      setSyncStatus(loaded ? 'synced' : 'idle');
      if (loaded) setLastSynced(new Date().toLocaleTimeString());
    });
  }, [user, loadFromCloudAction]);

  const debouncedSync = useCallback(() => {
    if (!user) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSyncStatus('syncing');
      const success = await syncToCloud(user.id);
      setSyncStatus(success ? 'synced' : 'error');
      if (success) setLastSynced(new Date().toLocaleTimeString());
    }, 2000);
  }, [user, syncToCloud]);

  useEffect(() => {
    if (!user) return;

    const unsub = useStore.subscribe(() => {
      debouncedSync();
    });

    return () => {
      unsub();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [user, debouncedSync]);

  const forceSync = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    const success = await syncToCloud(user.id);
    setSyncStatus(success ? 'synced' : 'error');
    if (success) setLastSynced(new Date().toLocaleTimeString());
  }, [user, syncToCloud]);

  return { syncStatus, lastSynced, forceSync };
}

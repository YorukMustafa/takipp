import type { TrackerSnapshot } from './types';
import { supabase } from './supabaseClient';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface RemoteUserData {
  payload: Partial<TrackerSnapshot>;
  updated_at: string;
}

function metaKey(userId?: string | null): string {
  return userId ? `takipp:v1:u:${userId}:syncMeta` : 'takipp:v1:syncMeta';
}

interface SyncMeta {
  lastSyncedAt: string | null;
  pendingPush: boolean;
}

export function readSyncMeta(userId?: string | null): SyncMeta {
  try {
    const raw = window.localStorage.getItem(metaKey(userId));
    if (!raw) return { lastSyncedAt: null, pendingPush: false };
    const parsed = JSON.parse(raw) as Partial<SyncMeta>;
    return {
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      pendingPush: Boolean(parsed.pendingPush),
    };
  } catch {
    return { lastSyncedAt: null, pendingPush: false };
  }
}

export function writeSyncMeta(meta: SyncMeta, userId?: string | null): void {
  window.localStorage.setItem(metaKey(userId), JSON.stringify(meta));
}

export async function fetchRemoteSnapshot(userId: string): Promise<RemoteUserData | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_data')
    .select('payload, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;
  return {
    payload: (data.payload ?? {}) as Partial<TrackerSnapshot>,
    updated_at: String(data.updated_at),
  };
}

export async function pushRemoteSnapshot(
  userId: string,
  snapshot: TrackerSnapshot,
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase yapılandırılmamış.');
  }
  const updatedAt = new Date().toISOString();
  const { error } = await supabase.from('user_data').upsert(
    {
      id: userId,
      payload: snapshot,
      updated_at: updatedAt,
    },
    { onConflict: 'id' },
  );

  if (error) {
    throw new Error(error.message);
  }
  return updatedAt;
}

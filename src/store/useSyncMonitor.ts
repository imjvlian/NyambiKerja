import { create } from 'zustand';
import type { Resource } from '@/utils/refreshQueue';

// Session only. Keep a single measurement per resource, without payloads or identifiers.
export const useSyncMonitor = create<{
  resources: Resource[];
  results: Partial<Record<Resource, { ok: boolean; elapsed: number; at: number }>>;
}>(() => ({ resources: [], results: {} }));

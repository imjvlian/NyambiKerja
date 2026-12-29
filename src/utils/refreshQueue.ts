export const syncLabels = {
  inbox: 'Chat', recruitment: 'Lamaran', projects: 'Proyek',
  tasks: 'Tugas', wallet: 'Dompet', moderation: 'Laporan',
};
export type Resource = keyof typeof syncLabels;

export function syncResources(admin: boolean): Resource[] {
  return admin ? ['wallet', 'moderation'] : Object.keys(syncLabels) as Resource[];
}

// Coalesce bursts per resource. A change during a read needs one follow-up read.
export function createRefreshQueue<K extends string>(
  jobs: Record<K, () => Promise<unknown>>,
  isCurrent: () => boolean,
  onResult?: (key: K, completed: boolean, elapsed: number) => void,
  enabled = Object.keys(jobs) as K[],
) {
  const timers = new Map<K, ReturnType<typeof setTimeout>>();
  const running = new Set<K>();
  const changed = new Set<K>();
  let disposed = false;

  function request(key: K, polling = false) {
    if (disposed || !enabled.includes(key) || !isCurrent() || timers.has(key)) return;
    if (running.has(key)) {
      if (!polling) changed.add(key);
      return;
    }
    timers.set(key, setTimeout(async () => {
      timers.delete(key);
      if (disposed || !isCurrent()) return;
      running.add(key);
      const start = performance.now();
      let completed = false;
      try {
        await jobs[key]();
        completed = true;
      } catch {
        // The next event or poll retries this read. Never retain raw errors.
      } finally {
        running.delete(key);
        if (changed.delete(key)) request(key);
        if (!disposed && isCurrent()) onResult?.(key, completed, Math.round(performance.now() - start));
      }
    }, 200));
  }

  return {
    request,
    all(polling = false) {
      for (const key of enabled) request(key, polling);
    },
    dispose() {
      disposed = true;
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      changed.clear();
    },
  };
}

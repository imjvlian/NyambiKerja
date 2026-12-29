// Coalesce bursts per resource. A change during a read needs one follow-up read.
export function createRefreshQueue<K extends string>(
  jobs: Record<K, () => Promise<unknown>>,
  isCurrent: () => boolean,
) {
  const timers = new Map<K, ReturnType<typeof setTimeout>>();
  const running = new Set<K>();
  const changed = new Set<K>();
  let disposed = false;

  function request(key: K, polling = false) {
    if (disposed || !isCurrent() || timers.has(key)) return;
    if (running.has(key)) {
      if (!polling) changed.add(key);
      return;
    }
    timers.set(key, setTimeout(async () => {
      timers.delete(key);
      if (disposed || !isCurrent()) return;
      running.add(key);
      try {
        await jobs[key]();
      } finally {
        running.delete(key);
        if (changed.delete(key)) request(key);
      }
    }, 200));
  }

  return {
    request,
    all(polling = false) {
      for (const key of Object.keys(jobs) as K[]) request(key, polling);
    },
    dispose() {
      disposed = true;
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      changed.clear();
    },
  };
}

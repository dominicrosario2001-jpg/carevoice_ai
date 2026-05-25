'use client';

import { useEffect, useState } from 'react';
import { callStore } from '@/lib/callStore';

/**
 * Subscribe to the global callStore and re-render on every change.
 * All returned values are from the store — no local state involved.
 */
export function useCallStore() {
  const [, tick] = useState(0);

  useEffect(() => {
    return callStore.subscribe(() => tick((n) => n + 1));
  }, []);

  return callStore;
}

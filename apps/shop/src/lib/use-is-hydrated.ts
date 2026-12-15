'use client'

import { useSyncExternalStore } from 'react'

const subscribeNoop = () => () => {}

// False during SSR and hydration, true afterwards. Used to wait for
// browser-only state (the localStorage cart) before rendering it, so the
// server-rendered empty cart never flashes for returning customers.
export function useIsHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

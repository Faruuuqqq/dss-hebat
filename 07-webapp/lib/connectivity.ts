// Browser connectivity is only a hint, not proof that a specific API is reachable.
export function getOnlineSnapshot(source: Pick<Navigator, 'onLine'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean {
  return source?.onLine ?? true
}

export function getServerOnlineSnapshot(): boolean {
  // Stable server/hydration snapshot. React checks the browser after hydration.
  return true
}

export function subscribeConnectivity(
  onChange: () => void,
  target: Pick<Window, 'addEventListener' | 'removeEventListener'> | undefined = typeof window === 'undefined' ? undefined : window,
): () => void {
  if (!target) return () => { }
  target.addEventListener('online', onChange)
  target.addEventListener('offline', onChange)
  return () => {
    target.removeEventListener('online', onChange)
    target.removeEventListener('offline', onChange)
  }
}

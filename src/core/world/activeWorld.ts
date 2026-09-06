/**
 * activeWorld — store reativo do "mundo ativo" (por usuário).
 * Qualquer tome/feature lê o mundo ativo sem passar props: garante que
 * "não aparece item de outro mundo no mundo ativo".
 */
import { useCallback, useEffect, useSyncExternalStore } from "react";

let activeWorldId: number | null = null;
const listeners = new Set<() => void>();

function emit() { listeners.forEach((l) => l()); }
function key(userId?: number | null) {
  return "worldweaver-active-world" + (userId != null ? "-" + userId : "");
}

export function getActiveWorldId(): number | null {
  return activeWorldId;
}

export function setActiveWorldId(id: number | null, userId?: number | null) {
  activeWorldId = id;
  try {
    if (id == null) localStorage.removeItem(key(userId));
    else localStorage.setItem(key(userId), String(id));
  } catch { /* ignore */ }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function useActiveWorld(userId?: number | null): [number | null, (id: number | null) => void] {
  useEffect(() => {
    let stored: number | null = null;
    try { const s = localStorage.getItem(key(userId)); stored = s ? Number(s) : null; } catch { /* ignore */ }
    if (activeWorldId !== stored) { activeWorldId = stored; emit(); }
  }, [userId]);

  const value = useSyncExternalStore(subscribe, () => activeWorldId);
  const set = useCallback((id: number | null) => { setActiveWorldId(id, userId); }, [userId]);
  return [value, set];
}
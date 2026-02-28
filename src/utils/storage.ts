// localStorage utility — safe for SSR and client-side

export function getData<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setData<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save ${key} to localStorage`, e);
  }
}

export function removeData(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
}

export function initializeIfEmpty<T>(key: string, defaultData: T): T {
  if (typeof window === 'undefined') return defaultData;
  const existing = getData<T>(key);
  if (existing === null || (Array.isArray(existing) && existing.length === 0)) {
    setData(key, defaultData);
    return defaultData;
  }
  return existing;
}

// Storage keys
export const STORAGE_KEYS = {
  PATIENTS: 'patients',
  APPOINTMENTS: 'appointments',
  PRESCRIPTIONS: 'prescriptions',
  SETTINGS: 'settings',
} as const;

import type { DemoRole } from './personas';

const USER_KEY = 'cevicheria_demo_user';

export interface DemoSessionUser {
  id: number;
  email: string;
  nombre: string;
  rol: DemoRole;
}

function storage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function readDemoUser(): DemoSessionUser | null {
  const raw = storage()?.getItem(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as DemoSessionUser;
    if (!parsed?.email || !parsed?.rol) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeDemoUser(user: DemoSessionUser): void {
  storage()?.setItem(USER_KEY, JSON.stringify(user));
}

export function clearDemoUser(): void {
  storage()?.removeItem(USER_KEY);
}

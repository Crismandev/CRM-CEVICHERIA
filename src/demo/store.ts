import { todayKey } from './money';
import { createSeed } from './seed';
import type { DemoComprobante, DemoState } from './types';

const STATE_KEY = 'cevicheria_demo_state';
const STATE_VERSION = 1;

interface PersistedDemo {
  version: number;
  day: string;
  state: DemoState;
}

let memory: DemoState | null = null;

function storage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

function persist(state: DemoState): void {
  const payload: PersistedDemo = { version: STATE_VERSION, day: todayKey(), state };
  storage()?.setItem(STATE_KEY, JSON.stringify(payload));
}

function load(): DemoState {
  const raw = storage()?.getItem(STATE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PersistedDemo;
      if (parsed?.version === STATE_VERSION && parsed.day === todayKey() && parsed.state) {
        return parsed.state;
      }
    } catch {
      // El JSON dañado se reemplaza con la semilla.
    }
  }
  const fresh = createSeed();
  persist(fresh);
  return fresh;
}

export function getDemoState(): DemoState {
  if (!memory) memory = load();
  return memory;
}

export function commitDemoState(): void {
  if (memory) persist(memory);
}

export function replaceDemoState(state: DemoState): void {
  memory = state;
  persist(state);
}

export function resetDemoState(): void {
  memory = null;
  storage()?.removeItem(STATE_KEY);
}

export function findDemoComprobante(id: string | number): DemoComprobante | null {
  const numeric = Number(id);
  return getDemoState().comprobantes.find((item) => item.idComprobante === numeric) ?? null;
}

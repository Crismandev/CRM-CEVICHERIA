/**
 * Demo pública de Pixelia.
 *
 * - `VITE_DEMO_MODE=true` o `DEMO_MODE=true` fuerza la demo (también en `npm run dev`).
 * - `VITE_DEMO_MODE=false` o `DEMO_MODE=false` restaura el login JWT y el API real.
 * - Si no hay variable: el build de producción (Vercel) entra en demo; el dev server sigue en el API.
 *
 * El valor queda en el bundle del navegador. No pongas secretos en variables con prefijo VITE_ o DEMO_.
 */
function rawDemoFlag(): string {
  const env = import.meta.env;
  return String(env.VITE_DEMO_MODE ?? env.DEMO_MODE ?? '').trim().toLowerCase();
}

export function isDemoMode(): boolean {
  const raw = rawDemoFlag();
  if (raw === 'true' || raw === '1' || raw === 'on') return true;
  if (raw === 'false' || raw === '0' || raw === 'off') return false;
  return import.meta.env.PROD;
}

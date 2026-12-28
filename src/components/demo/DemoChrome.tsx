import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { DEMO_PERSONAS, type DemoRole } from '../../demo/personas';

export const DemoBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200 ${className}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
    Modo demo
  </span>
);

interface RoleSwitcherProps {
  onDone?: () => void;
  tone?: 'dark' | 'light';
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ onDone, tone = 'dark' }) => {
  const { role, switchRole, resetDemo, demoMode } = useAuth();
  const { setActiveTable } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  if (!demoMode) return null;

  const active = (role || '').toUpperCase();
  const dark = tone === 'dark';

  const pick = (next: DemoRole) => {
    if (next === active) {
      onDone?.();
      return;
    }
    switchRole(next);
    setActiveTable(null);
    const dest = next === 'COCINA' ? '/cocina' : '/';
    if (location.pathname !== dest) navigate(dest);
    onDone?.();
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-extrabold uppercase tracking-widest ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Explorar como
        </span>
        <button
          type="button"
          onClick={resetDemo}
          className={`inline-flex items-center gap-1 min-h-10 text-[10px] font-bold uppercase tracking-wide cursor-pointer ${
            dark ? 'text-slate-400 hover:text-amber-300' : 'text-slate-500 hover:text-amber-700'
          }`}
          title="Volver a los datos de ejemplo de esta pestaña"
        >
          <RotateCcw className="h-3 w-3" />
          Reiniciar
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
        {DEMO_PERSONAS.map((persona) => {
          const selected = persona.rol === active;
          return (
            <button
              key={persona.rol}
              type="button"
              aria-pressed={selected}
              onClick={() => pick(persona.rol)}
              className={`min-h-10 px-1 py-2 rounded-md text-[10px] font-extrabold uppercase tracking-wide border transition-colors cursor-pointer whitespace-nowrap ${
                selected
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/50'
                  : dark
                    ? 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-white hover:border-slate-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {persona.corto}
            </button>
          );
        })}
      </div>
      <p className={`text-[10px] leading-snug ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        Datos de esta pestaña. Nada se envía a SUNAT.
      </p>
    </div>
  );
};

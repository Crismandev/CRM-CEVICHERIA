import React from 'react';
import { ChefHat, ShieldAlert, UtensilsCrossed, Wallet } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useBusiness } from '../../hooks/useBusiness';
import { DEMO_PERSONAS, type DemoRole } from '../../demo/personas';
import { DemoBadge } from './DemoChrome';

const ICONS: Record<DemoRole, React.ComponentType<{ className?: string }>> = {
  ADMINISTRADOR: ShieldAlert,
  CAJERO: Wallet,
  MOZO: UtensilsCrossed,
  COCINA: ChefHat,
};

const ACCENT: Record<DemoRole, string> = {
  ADMINISTRADOR: 'text-amber-600 bg-amber-50 border-amber-200',
  CAJERO: 'text-sky-700 bg-sky-50 border-sky-200',
  MOZO: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  COCINA: 'text-orange-700 bg-orange-50 border-orange-200',
};

export const DemoRolePicker: React.FC = () => {
  const { switchRole } = useAuth();
  const { business } = useBusiness();

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 font-sans overflow-hidden px-4 py-10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950/70" />
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      <div className="relative z-10 w-full max-w-3xl">
        <div className="text-center flex flex-col items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
            <UtensilsCrossed className="h-9 w-9" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-widest text-white leading-none">
              {business.nombre}
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
              Elige un rol para explorar
            </p>
          </div>
          <DemoBadge />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_PERSONAS.map((persona) => {
            const Icon = ICONS[persona.rol];
            return (
              <button
                key={persona.rol}
                type="button"
                onClick={() => switchRole(persona.rol)}
                className="text-left bg-white/95 border border-white/70 rounded-2xl p-4 shadow-2xl hover:shadow-emerald-900/20 hover:-translate-y-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className="flex items-start gap-3">
                  <span className={`p-2 rounded-xl border ${ACCENT[persona.rol]}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-black text-slate-900 text-sm uppercase tracking-wide">{persona.titulo}</h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{persona.nombre}</p>
                    <p className="text-sm text-slate-700 mt-2 leading-snug">{persona.resumen}</p>
                    <p className="text-[11px] font-semibold text-slate-500 mt-2">{persona.alcance}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-5 max-w-xl mx-auto leading-relaxed">
          Los datos de esta visita viven solo en tu navegador. Cobros, Yape, Plin, tarjeta y comprobantes UBL se simulan aquí:
          no se envían a SUNAT, ni a un correo, ni a una pasarela de pago. Puedes reiniciar la demo cuando quieras.
        </p>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { DetalleCocina } from '../types/database';
import { useToast } from '../hooks/useToast';
import { ChefHat, Clock, CheckCircle2, Flame, AlertCircle } from 'lucide-react';
import { formatKitchenStatus } from '../utils/format';

export const KitchenPage: React.FC = () => {
  const { showToast } = useToast();
  const [comandas, setComandas] = useState<DetalleCocina[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarComandas = async () => {
    try {
      const data = await api.getComandasCocina();
      setComandas(data);
    } catch (err: any) {
      console.error('Error cargando comandas de cocina:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarComandas();
    const interval = setInterval(cargarComandas, 3500); // Polling reactivo
    return () => clearInterval(interval);
  }, []);

  const handleCambiarEstado = async (idDetalle: number, nuevoEstado: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO') => {
    try {
      await api.actualizarEstadoCocina(idDetalle, nuevoEstado);
      showToast(`Plato marcado como ${formatKitchenStatus(nuevoEstado)}`, 'success');
      cargarComandas();
    } catch (err: any) {
      showToast(err.message || 'Error al cambiar estado', 'error');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900 text-white overflow-hidden font-sans">
      {/* Header Cocina */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
            <ChefHat className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              Monitor de Cocina (KDS)
              <span className="text-2xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                En vivo
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Despacho de comandas y preparación en tiempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-800/80 rounded-lg text-xs font-mono font-bold text-slate-300 flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-400" />
            {comandas.length} platos en cola
          </div>
        </div>
      </div>

      {/* Grid de Comandas */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
          </div>
        ) : comandas.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3">
            <CheckCircle2 className="h-14 w-14 text-emerald-500/30" />
            <h3 className="text-base font-bold text-slate-400">¡Cocina al día!</h3>
            <p className="text-xs text-slate-500 max-w-sm text-center">
              No hay comandas pendientes en este momento. Los nuevos pedidos tomados en salón aparecerán aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {comandas.map((c) => (
              <div
                key={c.idDetalle}
                className={`rounded-xl border p-4 flex flex-col justify-between transition-all duration-200 ${
                  c.estadoCocina === 'PENDIENTE'
                    ? 'bg-slate-800/90 border-amber-500/40 shadow-lg shadow-amber-950/20'
                    : 'bg-slate-800/50 border-sky-500/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-2 mb-3">
                    <span className="text-xs font-black px-2.5 py-1 rounded-md bg-slate-900 text-amber-400 font-mono">
                      {c.nombreMesa || `Mesa ${c.numeroMesa}`}
                    </span>
                    <span className={`text-3xs font-extrabold px-2 py-0.5 rounded tracking-wider ${
                      c.estadoCocina === 'PENDIENTE'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-sky-500/20 text-sky-300'
                    }`}>
                      {formatKitchenStatus(c.estadoCocina)}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-xl font-black text-white font-mono bg-slate-700/50 w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                      {c.cantidad}x
                    </span>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-slate-100 leading-snug">
                        {c.nombreProducto}
                      </h3>
                      {c.notasEspeciales && (
                        <div className="mt-2 text-2xs bg-amber-950/40 border border-amber-500/30 text-amber-300 px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          Nota: {c.notasEspeciales}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Acciones de Cocina */}
                <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-end gap-2">
                  {c.estadoCocina === 'PENDIENTE' && (
                    <button
                      onClick={() => handleCambiarEstado(c.idDetalle, 'EN_PREPARACION')}
                      className="min-h-10 px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Flame className="h-3.5 w-3.5" />
                      Preparar
                    </button>
                  )}
                  {c.estadoCocina === 'EN_PREPARACION' && (
                    <button
                      onClick={() => handleCambiarEstado(c.idDetalle, 'LISTO')}
                      className="min-h-10 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Listo para Despacho
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useBusiness } from '../hooks/useBusiness';
import { useToast } from '../hooks/useToast';
import type { BusinessConfig } from '../config/business';

export const SettingsPage: React.FC = () => {
  const { business, saveBusiness } = useBusiness();
  const { showToast } = useToast();
  const [form, setForm] = useState<BusinessConfig>(business);
  const [categoriasTexto, setCategoriasTexto] = useState(business.categorias.join(', '));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const categorias = categoriasTexto.split(',').map((item) => item.trim()).filter(Boolean);
    if (!form.nombre.trim()) {
      showToast('El nombre del restaurante es obligatorio.', 'error');
      return;
    }
    saveBusiness({
      ...form,
      nombre: form.nombre.trim(),
      subtitulo: form.subtitulo.trim() || 'POS e Inventario',
      categorias: categorias.length > 0 ? categorias : business.categorias,
    });
    showToast('Datos del local actualizados.', 'success');
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto h-full overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Configuración</p>
        <h2 className="text-xl font-black text-slate-900 mt-1">Datos del restaurante</h2>
        <p className="text-sm text-slate-500 mt-1">
          Estos datos aparecen en la barra lateral, el ticket y el XML de demostración. Cámbielos para adaptar el POS a cualquier local.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-bold text-slate-600">
            Nombre comercial
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
            />
          </label>
          <label className="block text-xs font-bold text-slate-600">
            Subtítulo o marca lateral
            <input
              value={form.subtitulo}
              onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
              className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
            />
          </label>
          <label className="block text-xs font-bold text-slate-600">
            Razón social
            <input
              value={form.razonSocial}
              onChange={(e) => setForm({ ...form, razonSocial: e.target.value })}
              className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-bold text-slate-600">
              RUC
              <input
                value={form.ruc}
                onChange={(e) => setForm({ ...form, ruc: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm font-mono"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Teléfono
              <input
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
              />
            </label>
          </div>
          <label className="block text-xs font-bold text-slate-600">
            Dirección
            <input
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
            />
          </label>
          <label className="block text-xs font-bold text-slate-600">
            Categorías sugeridas (separadas por coma)
            <input
              value={categoriasTexto}
              onChange={(e) => setCategoriasTexto(e.target.value)}
              className="mt-1 w-full min-h-11 px-3 border border-slate-200 rounded-lg text-sm"
            />
          </label>
          <button
            type="submit"
            className="min-h-11 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold"
          >
            Guardar datos del local
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useEffect, useState, useCallback } from 'react';
import { db } from '../services/db';
import { api } from '../services/api';
import type { Producto, Insumo, Receta } from '../types/database';
import { StockTable } from '../components/inventory/StockTable';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { 
  Package, Layers, UtensilsCrossed, Plus, Search, 
  AlertTriangle, Edit2, Trash2, CheckCircle, X 
} from 'lucide-react';
import { formatUnitCost } from '../utils/format';

export const InventoryPage: React.FC = () => {
  const { showToast } = useToast();
  const { isAdmin } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'platos' | 'insumos' | 'recetas'>('platos');
  
  // Platos
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loadingProductos, setLoadingProductos] = useState(true);

  // Insumos
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loadingInsumos, setLoadingInsumos] = useState(false);
  const [searchInsumo, setSearchInsumo] = useState('');
  const [showInsumoModal, setShowInsumoModal] = useState(false);
  const [formInsumo, setFormInsumo] = useState<Partial<Insumo>>({
    nombre: '',
    stockActual: 10,
    stockMinimo: 5,
    unidadMedida: 'kg',
    costoUnitario: 12.50,
  });

  // Recetas
  const [selectedProductoReceta, setSelectedProductoReceta] = useState<number | null>(null);
  const [recetasProducto, setRecetasProducto] = useState<Receta[]>([]);
  const [loadingRecetas, setLoadingRecetas] = useState(false);
  const [showAddRecetaModal, setShowAddRecetaModal] = useState(false);
  const [formReceta, setFormReceta] = useState<{ idInsumo: number; cantidadRequerida: number }>({
    idInsumo: 0,
    cantidadRequerida: 0.25,
  });

  const fetchProductos = useCallback(async () => {
    setLoadingProductos(true);
    try {
      const data = await db.getAllProductosAdmin();
      setProductos(data);
    } catch (err: any) {
      console.error('Error fetching admin products:', err);
    } finally {
      setLoadingProductos(false);
    }
  }, []);

  const fetchInsumos = useCallback(async () => {
    setLoadingInsumos(true);
    try {
      const data = await api.getInsumos();
      setInsumos(data);
    } catch (err: any) {
      console.error('Error fetching insumos:', err);
      showToast('Error al cargar insumos', 'error');
    } finally {
      setLoadingInsumos(false);
    }
  }, [showToast]);

  const fetchRecetasDeProducto = useCallback(async (prodId: number) => {
    setLoadingRecetas(true);
    try {
      const data = await api.getRecetasByProducto(prodId);
      setRecetasProducto(data);
    } catch (err: any) {
      console.error('Error fetching recetas:', err);
      showToast('Error al cargar la receta del plato', 'error');
    } finally {
      setLoadingRecetas(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProductos();
    fetchInsumos();
  }, [fetchProductos, fetchInsumos]);

  useEffect(() => {
    if (selectedProductoReceta) {
      fetchRecetasDeProducto(selectedProductoReceta);
    }
  }, [selectedProductoReceta, fetchRecetasDeProducto]);

  // Manejo de Insumos
  const handleGuardarInsumo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formInsumo.nombre || !formInsumo.unidadMedida) {
      showToast('Complete los datos obligatorios del insumo', 'error');
      return;
    }
    try {
      await api.guardarInsumo(formInsumo);
      showToast('Insumo registrado correctamente', 'success');
      setShowInsumoModal(false);
      fetchInsumos();
    } catch (err: any) {
      showToast(err.message || 'Error al guardar insumo', 'error');
    }
  };

  // Manejo de Recetas
  const handleGuardarReceta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductoReceta || !formReceta.idInsumo || formReceta.cantidadRequerida <= 0) {
      showToast('Seleccione un insumo y especifique la cantidad requerida', 'error');
      return;
    }
    try {
      await api.guardarReceta({
        idProducto: selectedProductoReceta,
        idInsumo: formReceta.idInsumo,
        cantidadRequerida: formReceta.cantidadRequerida,
      });
      showToast('Insumo añadido a la receta del plato', 'success');
      setShowAddRecetaModal(false);
      fetchRecetasDeProducto(selectedProductoReceta);
    } catch (err: any) {
      showToast(err.message || 'Error al guardar receta', 'error');
    }
  };

  const handleEliminarReceta = async (idReceta: number) => {
    try {
      await api.eliminarReceta(idReceta);
      showToast('Insumo removido de la receta', 'success');
      if (selectedProductoReceta) {
        fetchRecetasDeProducto(selectedProductoReceta);
      }
    } catch (err: any) {
      showToast('Error al remover insumo de la receta', 'error');
    }
  };

  const filteredInsumos = insumos.filter(i => 
    (i.nombre || '').toLowerCase().includes(searchInsumo.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto h-full overflow-y-auto">
      
      {/* Selector de Pestañas (Brechas B1 y B10) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto w-full pb-1">
          <button
            onClick={() => setActiveTab('platos')}
            className={`min-h-10 shrink-0 whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'platos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" /> Platos del Menú
          </button>
          
          <button
            onClick={() => setActiveTab('insumos')}
            className={`min-h-10 shrink-0 whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'insumos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Package className="h-4 w-4" /> Insumos & Materia Prima
          </button>

          <button
            onClick={() => {
              setActiveTab('recetas');
              if (!selectedProductoReceta && productos.length > 0) {
                setSelectedProductoReceta(Number(productos[0].id));
              }
            }}
            className={`min-h-10 shrink-0 whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'recetas'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Layers className="h-4 w-4" /> Recetas & Descuento Atómico
          </button>
        </div>
      </div>

      {/* PESTAÑA 1: PLATOS */}
      {activeTab === 'platos' && (
        <div>
          {loadingProductos && productos.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">Cargando platos del menú...</div>
          ) : (
            <StockTable productos={productos} onRefresh={fetchProductos} />
          )}
        </div>
      )}

      {/* PESTAÑA 2: INSUMOS (Brecha B1 y B10) */}
      {activeTab === 'insumos' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-slate-200 rounded-lg">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar insumo (pescado, limón, cebolla)..."
                value={searchInsumo}
                onChange={(e) => setSearchInsumo(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium focus:outline-none focus:border-slate-500"
              />
            </div>

            {isAdmin && (
              <button
                onClick={() => {
                  setFormInsumo({
                    nombre: '',
                    stockActual: 10,
                    stockMinimo: 5,
                    unidadMedida: 'kg',
                    costoUnitario: 10.0,
                  });
                  setShowInsumoModal(true);
                }}
                className="min-h-10 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Nuevo Insumo
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Nombre del Insumo</th>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Stock Actual</th>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Stock Mínimo</th>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Unidad</th>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Costo Unitario</th>
                  <th className="py-2.5 px-4 font-bold text-slate-600">Estado de Seguridad</th>
                  {isAdmin && <th className="py-2.5 px-4 text-right font-bold text-slate-600">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingInsumos ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">Cargando inventario de insumos...</td>
                  </tr>
                ) : filteredInsumos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">No hay insumos registrados.</td>
                  </tr>
                ) : (
                  filteredInsumos.map((insumo) => {
                    const isBajo = (insumo.stockActual ?? 0) <= (insumo.stockMinimo ?? 0);
                    return (
                      <tr key={insumo.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-slate-800">{insumo.nombre}</td>
                        <td className="py-3 px-4 font-extrabold text-slate-900">
                          {Number(insumo.stockActual).toFixed(3)}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {Number(insumo.stockMinimo).toFixed(3)}
                        </td>
                        <td className="py-3 px-4 uppercase font-bold text-slate-600">
                          {insumo.unidadMedida}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {formatUnitCost(insumo.costoUnitario)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            isBajo 
                              ? 'bg-rose-100 text-rose-800 animate-pulse' 
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {isBajo ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                            {isBajo ? 'Stock Crítico' : 'Adecuado'}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                setFormInsumo(insumo);
                                setShowInsumoModal(true);
                              }}
                              className="min-h-10 min-w-10 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                              title="Editar Insumo"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: RECETAS (Brecha B1) */}
      {activeTab === 'recetas' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Selector de Platos */}
          <div className="md:col-span-4 bg-white border border-slate-200 rounded-lg p-4">
            <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider mb-3">
              Seleccionar Plato
            </h3>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {productos.map((prod) => (
                <button
                  key={prod.id}
                  onClick={() => setSelectedProductoReceta(Number(prod.id))}
                  className={`w-full text-left p-2.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    selectedProductoReceta === Number(prod.id)
                      ? 'bg-slate-900 text-white'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{prod.nombre}</span>
                    <span className="text-[10px] opacity-70">S/ {Number(prod.precio).toFixed(2)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Tabla de Insumos de la Receta */}
          <div className="md:col-span-8 bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex justify-between items-center mb-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Receta de Preparación</span>
                <h3 className="font-black text-slate-900 text-base">
                  {productos.find(p => Number(p.id) === selectedProductoReceta)?.nombre || 'Seleccione un plato'}
                </h3>
              </div>
              {isAdmin && selectedProductoReceta && (
                <button
                  onClick={() => setShowAddRecetaModal(true)}
                  className="min-h-10 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Agregar Insumo
                </button>
              )}
            </div>

            <div className="border border-slate-100 rounded-lg overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-3 font-bold text-slate-600">Insumo Requerido</th>
                    <th className="py-2.5 px-3 font-bold text-slate-600">Cantidad por Plato</th>
                    <th className="py-2.5 px-3 font-bold text-slate-600">Unidad de Medida</th>
                    {isAdmin && <th className="py-2.5 px-3 text-right font-bold text-slate-600">Acción</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingRecetas ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">Cargando receta...</td>
                    </tr>
                  ) : recetasProducto.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Este plato no tiene receta configurada. Se venderá sin descuento automático de insumos.
                      </td>
                    </tr>
                  ) : (
                    recetasProducto.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-3 px-3 font-bold text-slate-800">{rec.insumo?.nombre || `Insumo #${rec.idInsumo}`}</td>
                        <td className="py-3 px-3 font-black text-emerald-700">{rec.cantidadRequerida}</td>
                        <td className="py-3 px-3 text-slate-600 uppercase font-semibold">{rec.insumo?.unidadMedida || 'kg'}</td>
                        {isAdmin && (
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => rec.id && handleEliminarReceta(rec.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded"
                              title="Remover insumo"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Insumo (Crear / Editar) */}
      {showInsumoModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">
                {formInsumo.id ? 'Editar Insumo' : 'Nuevo Insumo'}
              </h3>
              <button onClick={() => setShowInsumoModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleGuardarInsumo} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre del Insumo</label>
                <input
                  type="text"
                  required
                  value={formInsumo.nombre || ''}
                  onChange={(e) => setFormInsumo({ ...formInsumo, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium focus:outline-none"
                  placeholder="Filete de Pescado Corvina"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stock Actual</label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={formInsumo.stockActual ?? 0}
                    onChange={(e) => setFormInsumo({ ...formInsumo, stockActual: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stock Mínimo</label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={formInsumo.stockMinimo ?? 0}
                    onChange={(e) => setFormInsumo({ ...formInsumo, stockMinimo: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unidad Medida</label>
                  <select
                    value={formInsumo.unidadMedida || 'kg'}
                    onChange={(e) => setFormInsumo({ ...formInsumo, unidadMedida: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  >
                    <option value="kg">kg (Kilogramos)</option>
                    <option value="g">g (Gramos)</option>
                    <option value="l">l (Litros)</option>
                    <option value="ml">ml (Mililitros)</option>
                    <option value="unidad">unidad (Unidades)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Costo Unit. (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formInsumo.costoUnitario ?? 0}
                    onChange={(e) => setFormInsumo({ ...formInsumo, costoUnitario: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInsumoModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Asignar Insumo a Receta */}
      {showAddRecetaModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Asignar Insumo a Receta</h3>
              <button onClick={() => setShowAddRecetaModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleGuardarReceta} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Insumo Requerido</label>
                <select
                  required
                  value={formReceta.idInsumo}
                  onChange={(e) => setFormReceta({ ...formReceta, idInsumo: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                >
                  <option value={0}>Seleccione un insumo...</option>
                  {insumos.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nombre} ({i.unidadMedida})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cantidad Requerida por Plato</label>
                <input
                  type="number"
                  step="0.001"
                  required
                  value={formReceta.cantidadRequerida}
                  onChange={(e) => setFormReceta({ ...formReceta, cantidadRequerida: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  placeholder="0.250"
                />
              </div>
              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddRecetaModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold"
                >
                  Asignar a Receta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

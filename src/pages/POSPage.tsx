import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { db } from '../services/db';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';
import type { Producto, Mesa, TurnoCaja, Insumo } from '../types/database';
import { ProductGrid } from '../components/pos/ProductGrid';
import { TicketSidebar } from '../components/pos/TicketSidebar';
import { 
  TrendingUp, ShoppingBag, AlertTriangle, ArrowLeft, Plus, 
  Trash2, X, Search, DollarSign, Wallet
} from 'lucide-react';

export const POSPage: React.FC = () => {
  const { user, isAdmin, isCajero } = useAuth();
  const { activeTable, setActiveTable, clearCart } = useCart();
  const { showToast } = useToast();
  const { askConfirm } = useConfirm();
  
  const [showAddMesaModal, setShowAddMesaModal] = useState(false);
  const [nuevaMesaNombre, setNuevaMesaNombre] = useState('');
  const [nuevaMesaCapacidad, setNuevaMesaCapacidad] = useState(4);
  const [showCartMobile, setShowCartMobile] = useState(false);
  
  // Turno de Caja (Arqueo)
  const [turnoActual, setTurnoActual] = useState<TurnoCaja | null>(null);
  const [showAbrirTurnoModal, setShowAbrirTurnoModal] = useState(false);
  const [showCerrarTurnoModal, setShowCerrarTurnoModal] = useState(false);
  const [montoAperturaInput, setMontoAperturaInput] = useState('100.00');
  const [montoContadoInput, setMontoContadoInput] = useState('');
  
  // Insumos críticos
  const [insumosCriticos, setInsumosCriticos] = useState<Insumo[]>([]);
  const [showAlertasModal, setShowAlertasModal] = useState(false);

  // Filtros de Mesas
  const [mesaSearch, setMesaSearch] = useState('');
  const [mesaFilterTab, setMesaFilterTab] = useState<'Todas' | 'LIBRE' | 'OCUPADA' | 'EN_COBRANZA'>('Todas');

  useEffect(() => {
    setShowCartMobile(false);
  }, [activeTable]);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMesas, setLoadingMesas] = useState(true);

  const [metrics, setMetrics] = useState({
    totalSales: 0,
    orderCount: 0,
    lowStockCount: 0,
  });

  const filteredMesas = useMemo(() => {
    return mesas.filter((m) => {
      const matchesSearch = (m.nombre || '').toLowerCase().includes(mesaSearch.toLowerCase()) ||
                            String(m.numero || '').includes(mesaSearch);
      if (!matchesSearch) return false;

      const estadoNormalizado = (m.estado || '').toUpperCase();
      if (mesaFilterTab === 'Todas') return true;
      return estadoNormalizado === mesaFilterTab;
    });
  }, [mesas, mesaSearch, mesaFilterTab]);

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getProductos();
      setProductos(data);
    } catch (err: any) {
      console.error('Error al obtener productos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMesas = useCallback(async () => {
    setLoadingMesas(true);
    try {
      const data = await db.getMesas();
      setMesas(data);
    } catch (err: any) {
      console.error('Error al obtener mesas:', err);
    } finally {
      setLoadingMesas(false);
    }
  }, []);

  const fetchTurno = useCallback(async () => {
    if (!isAdmin && !isCajero) {
      setTurnoActual(null);
      return;
    }
    try {
      const turno = await api.getTurnoActual();
      setTurnoActual(turno);
    } catch (err) {
      console.error('Error al verificar turno:', err);
    }
  }, [isAdmin, isCajero]);

  const fetchMetrics = useCallback(async () => {
    try {
      const metricasRes = await api.getDashboardMetricas();
      const criticos = await api.getInsumosCriticos();
      setInsumosCriticos(criticos || []);
      setMetrics({
        totalSales: Number(metricasRes?.totalVentasHoy ?? metricasRes?.ventasHoy ?? 0),
        orderCount: Number(metricasRes?.totalPedidosCobradosHoy ?? metricasRes?.pedidosHoy ?? 0),
        lowStockCount: criticos?.length || 0,
      });
    } catch (err) {
      console.error('Error al obtener métricas:', err);
    }
  }, []);

  useEffect(() => {
    fetchMesas();
    fetchProductos();
    fetchTurno();
    fetchMetrics();
    
    const subscription = db.subscribeToMesas(() => {
      fetchMesas();
    });

    const interval = setInterval(() => {
      fetchMetrics();
    }, 15000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, [fetchMesas, fetchProductos, fetchTurno, fetchMetrics]);

  const handleOcuparMesa = async (mesa: Mesa) => {
    try {
      const meseroAsignado = user?.email || 'Desconocido';
      await db.updateMesaEstado(mesa.id, 'ocupada', meseroAsignado);
      setActiveTable(mesa.nombre);
    } catch (err: any) {
      console.error('Error al ocupar mesa:', err);
      showToast('Error al ocupar mesa: ' + (err.message || err), 'error');
    }
  };

  const handleLiberarMesa = (mesa: Mesa) => {
    askConfirm({
      title: 'Liberar Mesa',
      message: `¿Está seguro de que desea liberar la ${mesa.nombre}? Esto vaciará su pedido actual.`,
      confirmText: 'Liberar Mesa',
      onConfirm: async () => {
        try {
          await db.updateMesaEstado(mesa.id, 'libre', null);
          setActiveTable(mesa.nombre);
          setTimeout(() => {
            clearCart();
            setActiveTable(null);
          }, 50);
          showToast(`La ${mesa.nombre} ha sido liberada.`, 'info');
          fetchMesas();
        } catch (err: any) {
          console.error('Error al liberar mesa:', err);
          showToast('Error al liberar mesa: ' + (err.message || err), 'error');
        }
      }
    });
  };

  const handleAgregarMesaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaMesaNombre || !nuevaMesaNombre.trim()) {
      showToast('Por favor ingrese un nombre para la mesa.', 'error');
      return;
    }
    try {
      await db.addMesa(nuevaMesaNombre.trim(), nuevaMesaCapacidad);
      showToast(`Mesa "${nuevaMesaNombre.trim()}" agregada exitosamente.`, 'success');
      setShowAddMesaModal(false);
      setNuevaMesaNombre('');
      setNuevaMesaCapacidad(4);
      fetchMesas();
    } catch (err: any) {
      showToast('Error al agregar mesa: ' + (err.message || err), 'error');
    }
  };

  const handleAbrirTurno = async (e: React.FormEvent) => {
    e.preventDefault();
    const monto = parseFloat(montoAperturaInput);
    if (isNaN(monto) || monto < 0) {
      showToast('Monto de apertura inválido', 'error');
      return;
    }
    try {
      const nuevoTurno = await api.abrirTurno(monto);
      setTurnoActual(nuevoTurno);
      setShowAbrirTurnoModal(false);
      showToast(`Turno aperturado con S/ ${monto.toFixed(2)}`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error al aperturar turno', 'error');
    }
  };

  const handleCerrarTurno = async (e: React.FormEvent) => {
    e.preventDefault();
    const contado = parseFloat(montoContadoInput);
    if (isNaN(contado) || contado < 0) {
      showToast('Ingrese el monto físico contado en caja', 'error');
      return;
    }
    try {
      const turnoCerrado = await api.cerrarTurno(contado);
      setTurnoActual(null);
      setShowCerrarTurnoModal(false);
      const dif = turnoCerrado.diferencia ?? 0;
      const estadoDif = dif >= 0 ? `sobrante/cuadrado de S/ ${dif.toFixed(2)}` : `faltante de S/ ${Math.abs(dif).toFixed(2)}`;
      showToast(`Cierre de caja completado con ${estadoDif}.`, 'success');
      fetchTurno();
    } catch (err: any) {
      showToast(err.message || 'Error al cerrar turno', 'error');
    }
  };

  const activeMesaObj = mesas.find(m => m.nombre === activeTable);

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden relative">
      {/* VISTA 1: GRILLA DE MESAS (Si no hay mesa activa seleccionada) */}
      {!activeTable ? (
        <div className="flex-1 flex flex-col overflow-y-auto bg-slate-50 p-6 space-y-6">
          
          {/* Banner de Métricas & Estado de Caja */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-shrink-0">
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Ventas de Hoy</span>
                <h4 className="text-lg font-black text-slate-800 leading-none">S/ {metrics.totalSales.toFixed(2)}</h4>
              </div>
              <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Pedidos Atendidos</span>
                <h4 className="text-lg font-black text-slate-800 leading-none">{metrics.orderCount} órdenes</h4>
              </div>
              <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>

            {/* Alerta de Stock de Insumos (Brecha B10) */}
            <div 
              onClick={() => setShowAlertasModal(true)}
              className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-2xs cursor-pointer hover:border-amber-300 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Insumos Críticos</span>
                <h4 className={`text-lg font-black leading-none ${metrics.lowStockCount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                  {metrics.lowStockCount} alertas
                </h4>
              </div>
              <div className={`p-2.5 rounded-lg ${metrics.lowStockCount > 0 ? 'bg-amber-100 text-amber-700 animate-pulse' : 'bg-slate-100 text-slate-500'}`}>
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>

            {/* Turno de Caja (Brecha B3) */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Caja Registradora</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                  turnoActual ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {turnoActual ? 'TURNO ABIERTO' : 'CAJA CERRADA'}
                </span>
              </div>
              {(isAdmin || isCajero) && (
                <div>
                  {!turnoActual ? (
                    <button
                      onClick={() => setShowAbrirTurnoModal(true)}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Wallet className="h-3.5 w-3.5" /> Abrir
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setMontoContadoInput(String(turnoActual.montoEsperado || ''));
                        setShowCerrarTurnoModal(true);
                      }}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <DollarSign className="h-3.5 w-3.5" /> Arqueo
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Filtros de Mesas */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-slate-200 rounded-lg shadow-2xs">
            <div className="flex flex-wrap items-center gap-2">
              {(['Todas', 'LIBRE', 'OCUPADA', 'EN_COBRANZA'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setMesaFilterTab(tab)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase transition-all duration-150 cursor-pointer ${
                    mesaFilterTab === tab
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab === 'Todas' ? 'Todas las Mesas' : tab.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar mesa o número..."
                  value={mesaSearch}
                  onChange={(e) => setMesaSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium focus:outline-none focus:border-slate-500"
                />
              </div>

              {isAdmin && (
                <button
                  onClick={() => setShowAddMesaModal(true)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer flex-shrink-0"
                >
                  <Plus className="h-4 w-4" /> Nueva Mesa
                </button>
              )}
            </div>
          </div>

          {/* Grilla de 22 Mesas (Brecha B6) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {loadingMesas ? (
              <div className="col-span-full py-12 text-center text-slate-400">Cargando mesas del salón...</div>
            ) : filteredMesas.map((mesa) => {
              const estado = (mesa.estado || 'LIBRE').toUpperCase();
              const isLibre = estado === 'LIBRE';
              const isCobranza = estado === 'EN_COBRANZA';

              return (
                <div
                  key={mesa.id}
                  className={`relative border rounded-xl p-4 flex flex-col justify-between transition-all duration-150 hover:shadow-md ${
                    isLibre
                      ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                      : isCobranza
                      ? 'bg-amber-50/60 border-amber-300 hover:border-amber-500'
                      : 'bg-rose-50/40 border-rose-200 hover:border-rose-400'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-black text-slate-800 text-sm">{mesa.nombre}</h4>
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                        Capacidad: {mesa.capacidad || 4} pers.
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      isLibre
                        ? 'bg-emerald-100 text-emerald-800'
                        : isCobranza
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {isLibre ? 'Libre' : isCobranza ? 'Cobranza' : 'Ocupada'}
                    </span>
                  </div>

                  {mesa.atendidoPor && (
                    <div className="mt-2 text-[11px] text-slate-600 truncate">
                      Atiende: <span className="font-semibold">{mesa.atendidoPor.split('@')[0]}</span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    {isLibre ? (
                      <button
                        onClick={() => handleOcuparMesa(mesa)}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold cursor-pointer transition-colors"
                      >
                        Abrir Mesa
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => setActiveTable(mesa.nombre)}
                          className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold cursor-pointer transition-colors"
                        >
                          Ver Comanda
                        </button>
                        <button
                          onClick={() => handleLiberarMesa(mesa)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded border border-slate-200 hover:border-rose-200 cursor-pointer"
                          title="Liberar mesa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* VISTA 2: TOMA DE PEDIDO CON PRODUCTOS Y TICKET SIDEBAR */
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
            {/* Header del Salón */}
            <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setActiveTable(null)}
                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer flex items-center gap-1 text-xs font-bold"
                >
                  <ArrowLeft className="h-4 w-4" /> Salón
                </button>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-none">{activeTable}</h3>
                  <span className="text-[11px] text-slate-500 font-semibold">
                    Capacidad: {activeMesaObj?.capacidad || 4} comensales
                  </span>
                </div>
              </div>

              {/* Botón flotante móvil para abrir carrito */}
              <button
                onClick={() => setShowCartMobile(true)}
                className="lg:hidden px-3 py-1.5 bg-emerald-600 text-white rounded-md text-xs font-bold cursor-pointer"
              >
                Ver Comanda
              </button>
            </div>

            {/* Grilla de Productos */}
            <div className="flex-1 overflow-y-auto p-6">
              <ProductGrid productos={productos} loading={loading} />
            </div>
          </div>

          {/* Ticket Sidebar Derecho */}
          <div className="hidden lg:block w-96 border-l border-slate-200 bg-white">
            <TicketSidebar 
              activeMesaId={activeMesaObj?.id || activeMesaObj?.idMesa}
              onOrderSuccess={() => {
                fetchMesas();
                fetchMetrics();
              }} 
            />
          </div>

          {/* Ticket Sidebar Móvil Drawer */}
          {showCartMobile && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div 
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
                onClick={() => setShowCartMobile(false)}
              />
              <div className="relative ml-auto w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
                <TicketSidebar 
                  activeMesaId={activeMesaObj?.id || activeMesaObj?.idMesa}
                  onOrderSuccess={() => {
                    fetchMesas();
                    fetchMetrics();
                    setShowCartMobile(false);
                  }} 
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Apertura de Turno (Brecha B3) */}
      {showAbrirTurnoModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Apertura de Caja Registradora</h3>
              <button onClick={() => setShowAbrirTurnoModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAbrirTurno} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Monto de Apertura (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={montoAperturaInput}
                  onChange={(e) => setMontoAperturaInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-bold focus:outline-none focus:border-emerald-500"
                  placeholder="100.00"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">Fondo de caja para cambio y vueltos.</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAbrirTurnoModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold"
                >
                  Aperturar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Cierre y Arqueo de Caja (Brecha B3) */}
      {showCerrarTurnoModal && turnoActual && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Arqueo y Cierre de Caja</h3>
              <button onClick={() => setShowCerrarTurnoModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCerrarTurno} className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-lg space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Monto de Apertura:</span>
                  <span className="font-bold text-slate-800">S/ {turnoActual.montoApertura.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Monto Esperado en Sistema:</span>
                  <span className="font-extrabold text-emerald-700 text-sm">S/ {(turnoActual.montoEsperado ?? 0).toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Monto Físico Contado (Efectivo)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={montoContadoInput}
                  onChange={(e) => setMontoContadoInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-bold focus:outline-none focus:border-slate-800"
                  placeholder="0.00"
                />
              </div>

              {montoContadoInput && !isNaN(parseFloat(montoContadoInput)) && (
                <div className={`p-3 rounded-lg text-xs font-bold flex justify-between ${
                  (parseFloat(montoContadoInput) - (turnoActual.montoEsperado ?? 0)) >= 0
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}>
                  <span>Diferencia de Arqueo:</span>
                  <span>
                    S/ {(parseFloat(montoContadoInput) - (turnoActual.montoEsperado ?? 0)).toFixed(2)}
                    {(parseFloat(montoContadoInput) - (turnoActual.montoEsperado ?? 0)) < 0 ? ' (Faltante)' : ' (Conforme/Sobrante)'}
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCerrarTurnoModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-bold cursor-pointer"
                >
                  Confirmar Cierre de Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Alertas de Stock de Insumos (Brecha B10) */}
      {showAlertasModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <h3 className="font-black text-slate-900 text-base">Alertas de Insumos Críticos</h3>
              </div>
              <button onClick={() => setShowAlertasModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {insumosCriticos.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-sm">
                Todos los insumos se encuentran por encima de su stock mínimo de seguridad.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {insumosCriticos.map((insumo, idx) => (
                  <div key={insumo.idInsumo || insumo.id || idx} className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{insumo.nombreInsumo || insumo.nombre}</div>
                      <div className="text-slate-500">Unidad: {insumo.unidadMedida}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-rose-600">Stock: {insumo.stockActual} {insumo.unidadMedida}</div>
                      <div className="text-slate-400 text-[10px]">Mínimo: {insumo.stockMinimo} {insumo.unidadMedida}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowAlertasModal(false)}
                className="px-4 py-2 bg-slate-800 text-white rounded-md text-xs font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Agregar Nueva Mesa */}
      {showAddMesaModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Agregar Nueva Mesa</h3>
              <button onClick={() => setShowAddMesaModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAgregarMesaSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nombre o Número</label>
                <input
                  type="text"
                  required
                  value={nuevaMesaNombre}
                  onChange={(e) => setNuevaMesaNombre(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-medium focus:outline-none focus:border-slate-800"
                  placeholder="Mesa 23"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Capacidad (Comensales)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={nuevaMesaCapacidad}
                  onChange={(e) => setNuevaMesaCapacidad(parseInt(e.target.value) || 4)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-medium focus:outline-none focus:border-slate-800"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMesaModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold cursor-pointer"
                >
                  Crear Mesa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

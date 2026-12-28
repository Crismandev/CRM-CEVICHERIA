import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { db } from '../services/db';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type { Orden, OrdenDetalle } from '../types/database';
import { PrintReceipt } from '../components/pos/PrintReceipt';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';
import { 
  History, Search, Eye, Ban, 
  TrendingUp, XCircle, Printer, Download
} from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const { showToast } = useToast();
  const { askConfirm } = useConfirm();
  const { isAdmin } = useAuth();
  
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [tipoFilter, setTipoFilter] = useState<string>('todos');
  const [metodoFilter, setMetodoFilter] = useState<string>('todos');
  const [dateFilter, setDateFilter] = useState<string>('hoy');

  // Detalles de comprobante seleccionado
  const [selectedOrden, setSelectedOrden] = useState<Orden | null>(null);
  const [selectedDetalles, setSelectedDetalles] = useState<OrdenDetalle[]>([]);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  // Impresión
  const [printData, setPrintData] = useState<{ orden: Orden; items: any[] } | null>(null);

  const fetchOrdenes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getOrdenes();
      setOrdenes(data);
    } catch (err: any) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrdenes();
  }, [fetchOrdenes]);

  const handleSelectOrden = async (orden: Orden) => {
    setSelectedOrden(orden);
    setLoadingDetalles(true);
    try {
      const data = await db.getOrdenDetalles(orden.id);
      setSelectedDetalles(data);
    } catch (err: any) {
      console.error('Error fetching order details:', err);
      showToast('Error al cargar detalles de la comanda', 'error');
    } finally {
      setLoadingDetalles(false);
    }
  };

  const handleAnnulOrder = (ordenId: string) => {
    if (!isAdmin) {
      showToast('Solo los administradores pueden anular comprobantes emitidos.', 'error');
      return;
    }
    askConfirm({
      title: 'Anular Comprobante de Pago',
      message: '¿Está seguro de que desea ANULAR este comprobante? Los insumos consumidos por receta serán reincorporados automáticamente al stock.',
      confirmText: 'Anular Comprobante',
      onConfirm: async () => {
        try {
          await db.anularOrden(ordenId);
          showToast('Comprobante anulado e insumos revertidos en inventario.', 'success');
          setSelectedOrden((prev) => prev ? { ...prev, estado: 'anulado' } : null);
          fetchOrdenes();
        } catch (err: any) {
          showToast(`Error al anular orden: ${err.message || err}`, 'error');
        }
      }
    });
  };

  const handleDescargarUbl = async (comprobanteId: string, serieCorrelativo?: string) => {
    try {
      showToast('Descargando archivo XML UBL 2.1...', 'info');
      await api.descargarXmlUbl(comprobanteId, serieCorrelativo);
      showToast('XML UBL 2.1 descargado correctamente.', 'success');
    } catch (err: any) {
      showToast(`Error al descargar XML UBL: ${err.message || err}`, 'error');
    }
  };

  const handleReprint = () => {
    if (!selectedOrden || selectedDetalles.length === 0) return;

    const printItems = selectedDetalles.map((det) => ({
      nombre: det.productos?.nombre || 'Plato',
      cantidad: det.cantidad,
      precioUnitario: det.precio_unitario,
      subtotal: det.subtotal,
    }));

    setPrintData({ orden: selectedOrden, items: printItems });

    setTimeout(() => {
      window.print();
      setPrintData(null);
    }, 350);
  };

  // Filtrado multidimensional (Brecha B9)
  const filteredOrdenes = useMemo(() => {
    return ordenes.filter((o) => {
      // 1. Búsqueda por serie, correlativo o DNI/RUC
      const serie = (o.serieCorrelativo || o.id || '').toLowerCase();
      const doc = (o.documento_cliente || '').toLowerCase();
      const matchesSearch = serie.includes(searchTerm.toLowerCase()) || doc.includes(searchTerm.toLowerCase());

      // 2. Filtro de estado
      const estadoNorm = (o.estado || '').toLowerCase();
      const matchesStatus = statusFilter === 'todos' || 
        (statusFilter === 'pagado' && (estadoNorm === 'pagado' || estadoNorm === 'emitido')) ||
        (statusFilter === 'anulado' && estadoNorm === 'anulado');

      // 3. Filtro de tipo comprobante
      const tipoNorm = (o.tipo_comprobante || '').toUpperCase();
      const matchesTipo = tipoFilter === 'todos' || tipoNorm === tipoFilter;

      // 4. Filtro de método de pago
      const metodoNorm = (o.metodoPago || '').toUpperCase();
      const matchesMetodo = metodoFilter === 'todos' || metodoNorm === metodoFilter;

      // 5. Filtro de fecha
      const date = new Date(o.fecha_creacion);
      const now = new Date();
      let matchesDate = true;

      if (dateFilter === 'hoy') {
        matchesDate = date.toDateString() === now.toDateString();
      } else if (dateFilter === 'ayer') {
        const yesterday = new Date();
        yesterday.setDate(now.getDate() - 1);
        matchesDate = date.toDateString() === yesterday.toDateString();
      } else if (dateFilter === '7dias') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);
        matchesDate = date >= sevenDaysAgo;
      }

      return matchesSearch && matchesStatus && matchesTipo && matchesMetodo && matchesDate;
    });
  }, [ordenes, searchTerm, statusFilter, tipoFilter, metodoFilter, dateFilter]);

  // Cálculos de Resumen
  const metrics = useMemo(() => {
    const netas = filteredOrdenes
      .filter((o) => (o.estado || '').toLowerCase() === 'pagado' || (o.estado || '').toLowerCase() === 'emitido')
      .reduce((acc, o) => acc + Number(o.total), 0);

    const anuladas = filteredOrdenes
      .filter((o) => (o.estado || '').toLowerCase() === 'anulado')
      .reduce((acc, o) => acc + Number(o.total), 0);

    return {
      totalNeto: netas,
      totalAnulado: anuladas,
      cantidad: filteredOrdenes.length,
    };
  }, [filteredOrdenes]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto h-full flex flex-col overflow-y-auto">
      
      {/* 1. KPIs Superiores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-shrink-0">
        <div className="bg-white border border-slate-200 rounded-lg p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-widest">Ventas Netas (Filtro)</span>
            <h3 className="text-xl font-black text-slate-800 leading-none">S/ {metrics.totalNeto.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-widest">Monto Anulado</span>
            <h3 className="text-xl font-black text-slate-800 leading-none">S/ {metrics.totalAnulado.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-red-50 rounded-lg text-red-600">
            <XCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-widest">Comprobantes</span>
            <h3 className="text-xl font-black text-slate-800 leading-none">{metrics.cantidad} docs</h3>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
            <History className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 2. Filtros Multidimensionales (Brecha B9) */}
      <div className="flex flex-col lg:flex-row justify-between gap-4 items-start lg:items-center bg-white border border-slate-200 rounded-lg p-4 flex-shrink-0">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Búsqueda */}
          <div className="relative w-full md:w-56">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar serie, correlativo, DNI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:outline-none focus:border-slate-500"
            />
          </div>

          {/* Tipo de Comprobante */}
          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-700"
          >
            <option value="todos">Todos los Tipos</option>
            <option value="BOLETA">Boletas</option>
            <option value="FACTURA">Facturas</option>
            <option value="TICKET">Tickets</option>
          </select>

          {/* Método de Pago (Brecha B2) */}
          <select
            value={metodoFilter}
            onChange={(e) => setMetodoFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-700"
          >
            <option value="todos">Todos los Métodos</option>
            <option value="EFECTIVO">Efectivo</option>
            <option value="YAPE">Yape</option>
            <option value="PLIN">Plin</option>
            <option value="TARJETA">Tarjeta</option>
          </select>

          {/* Estado */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-700"
          >
            <option value="todos">Todos los Estados</option>
            <option value="pagado">Emitidos / Pagados</option>
            <option value="anulado">Anulados</option>
          </select>

          {/* Fechas */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-md p-1">
            {['hoy', 'ayer', '7dias', 'todos'].map((range) => (
              <button
                key={range}
                onClick={() => setDateFilter(range)}
                className={`min-h-10 px-2.5 py-2 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  dateFilter === range ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Contenedor de Lista y Vista Previa */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Tabla de Comprobantes */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg flex flex-col min-h-0 overflow-hidden">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-3 font-bold text-slate-600">Serie / Correlativo</th>
                  <th className="py-2.5 px-3 font-bold text-slate-600">Fecha / Hora</th>
                  <th className="py-2.5 px-3 font-bold text-slate-600">Método</th>
                  <th className="py-2.5 px-3 font-bold text-slate-600">Total</th>
                  <th className="py-2.5 px-3 font-bold text-slate-600">Estado</th>
                  <th className="py-2.5 px-3 text-right font-bold text-slate-600">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">Cargando comprobantes...</td>
                  </tr>
                ) : filteredOrdenes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">No se encontraron registros con los filtros seleccionados.</td>
                  </tr>
                ) : (
                  filteredOrdenes.map((orden) => {
                    const isSelected = selectedOrden?.id === orden.id;
                    const isAnulado = (orden.estado || '').toLowerCase() === 'anulado';

                    return (
                      <tr
                        key={orden.id}
                        onClick={() => handleSelectOrden(orden)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="font-mono font-bold text-slate-800">
                            {orden.serieCorrelativo || orden.id.slice(0, 8)}
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            {orden.tipo_comprobante} {orden.documento_cliente ? `• ${orden.documento_cliente}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                          {new Date(orden.fecha_creacion).toLocaleDateString('es-PE', {
                            day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                            {orden.metodoPago || 'EFECTIVO'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-900">
                          S/ {Number(orden.total).toFixed(2)}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            isAnulado ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {isAnulado ? 'Anulado' : 'Emitido'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectOrden(orden);
                            }}
                            className="min-h-10 min-w-10 inline-flex items-center justify-center hover:bg-slate-200 rounded text-slate-600"
                            title="Ver Detalle"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel Lateral: Detalle del Comprobante & Descarga XML UBL 2.1 */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg flex flex-col p-5 overflow-y-auto">
          {selectedOrden ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Comprobante</span>
                  <h3 className="font-mono text-base font-black text-slate-900">
                    {selectedOrden.serieCorrelativo || selectedOrden.id}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {new Date(selectedOrden.fecha_creacion).toLocaleString('es-PE')}
                  </div>
                </div>
                <div className="flex gap-2">
                  {/* Descarga XML UBL 2.1 (Brecha B4) */}
                  <button
                    onClick={() => handleDescargarUbl(selectedOrden.id, selectedOrden.serieCorrelativo)}
                    className="min-h-10 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Descargar XML UBL 2.1 oficial"
                  >
                    <Download className="h-4 w-4" /> XML UBL
                  </button>
                  <button
                    onClick={handleReprint}
                    className="min-h-10 min-w-10 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Imprimir ticket"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Datos de Pago */}
              <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tipo de Comprobante:</span>
                  <span className="font-bold text-slate-800 uppercase">{selectedOrden.tipo_comprobante}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Documento Cliente:</span>
                  <span className="font-bold text-slate-800">{selectedOrden.documento_cliente || 'Clientes Varios'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Método de Pago:</span>
                  <span className="font-bold text-slate-800">{selectedOrden.metodoPago || 'EFECTIVO'}</span>
                </div>
                {selectedOrden.montoRecibido !== undefined && selectedOrden.montoRecibido !== null && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Monto Recibido:</span>
                    <span className="font-bold text-slate-800">S/ {Number(selectedOrden.montoRecibido).toFixed(2)}</span>
                  </div>
                )}
                {selectedOrden.vuelto !== undefined && selectedOrden.vuelto !== null && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Vuelto Entregado:</span>
                    <span className="font-bold text-emerald-700">S/ {Number(selectedOrden.vuelto).toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Items / Detalle con notas especiales (Brecha B8) */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Detalle de Platos</h4>
                {loadingDetalles ? (
                  <div className="py-4 text-center text-slate-400 text-xs">Cargando ítems...</div>
                ) : (
                  <div className="space-y-2">
                    {selectedDetalles.map((det) => (
                      <div key={det.id} className="p-2.5 bg-slate-50 rounded-md text-xs">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>{det.cantidad}x {det.productos?.nombre || 'Plato'}</span>
                          <span>S/ {Number(det.subtotal).toFixed(2)}</span>
                        </div>
                        {det.notasEspeciales && (
                          <div className="text-[11px] text-amber-700 italic mt-0.5">
                            Nota: {det.notasEspeciales}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Totales */}
              <div className="border-t border-slate-200 pt-3 space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal (Base Imponible):</span>
                  <span>S/ {(Number(selectedOrden.total) / 1.18).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>IGV (18%):</span>
                  <span>S/ {(Number(selectedOrden.total) - Number(selectedOrden.total) / 1.18).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 text-sm pt-1 border-t border-slate-100">
                  <span>TOTAL:</span>
                  <span>S/ {Number(selectedOrden.total).toFixed(2)}</span>
                </div>
              </div>

              {/* Botón de Anulación (Solo Administrador) */}
              {isAdmin && (selectedOrden.estado || '').toLowerCase() !== 'anulado' && (
                <div className="pt-4 border-t border-slate-200">
                  <button
                    onClick={() => handleAnnulOrder(selectedOrden.id)}
                    className="w-full min-h-11 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Ban className="h-4 w-4" /> Anular Comprobante & Revertir Insumos
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs text-center py-12">
              <History className="h-10 w-10 mb-2 stroke-1" />
              Selecciona un comprobante de la lista para ver su detalle y descargar el XML UBL 2.1.
            </div>
          )}
        </div>
      </div>

      {/* Impresión oculta */}
      {printData && (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-4">
          <PrintReceipt orden={printData.orden} items={printData.items} />
        </div>
      )}
    </div>
  );
};

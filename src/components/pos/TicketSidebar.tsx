import React, { useState } from 'react';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { useConfirm } from '../../hooks/useConfirm';
import type { TipoComprobante, MetodoPago, Orden } from '../../types/database';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { Trash2, Plus, Minus, CreditCard, Receipt, User, ArrowLeft, Send, MessageSquare } from 'lucide-react';

export interface CheckoutResult {
  orden: Orden;
  items: {
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
    notasEspeciales?: string | null;
  }[];
}

interface TicketSidebarProps {
  activeMesaId?: number;
  onCheckoutSuccess?: (result: CheckoutResult) => void;
  onOrderSuccess?: () => void;
  onCloseMobile?: () => void;
}

export const TicketSidebar: React.FC<TicketSidebarProps> = ({
  activeMesaId,
  onCheckoutSuccess,
  onOrderSuccess,
  onCloseMobile,
}) => {
  const { showToast } = useToast();
  const { askConfirm } = useConfirm();
  const { user, isAdmin, isCajero, isMozo } = useAuth();
  const canCharge = isAdmin || isCajero;
  const canSendKitchen = isAdmin || isCajero || isMozo;
  const { cart, decrementQuantity, addToCart, updateItemNote, total, clearCart, activeTable } = useCart();
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>('ticket');
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('EFECTIVO');
  const [montoRecibido, setMontoRecibido] = useState<string>('');
  const [documentoCliente, setDocumentoCliente] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [itemNotaAbierto, setItemNotaAbierto] = useState<string | number | null>(null);

  const montoRecibidoNum = parseFloat(montoRecibido) || total;
  const vuelto = metodoPago === 'EFECTIVO' ? Math.max(0, montoRecibidoNum - total) : 0;

  const getValidationError = (): string | null => {
    if (cart.length === 0) return 'El carrito está vacío';

    if (tipoComprobante === 'factura') {
      if (!documentoCliente) return 'El RUC es obligatorio para Facturas';
      if (!/^[0-9]{11}$/.test(documentoCliente)) return 'El RUC debe tener 11 dígitos numéricos';
    }

    if (tipoComprobante === 'boleta' && documentoCliente) {
      if (!/^[0-9]{8}$/.test(documentoCliente)) return 'El DNI debe tener 8 dígitos numéricos';
    }

    if (metodoPago === 'EFECTIVO' && montoRecibido !== '' && montoRecibidoNum < total) {
      return `Monto recibido insuficiente (Mínimo S/ ${total.toFixed(2)})`;
    }

    return null;
  };

  const error = getValidationError();

  const persistPedido = async () => {
    const mesaId = activeMesaId || (activeTable ? parseInt(activeTable.replace(/\D/g, ''), 10) : 1);
    const itemsReq = cart.map((item) => ({
      idProducto: Number(item.producto.id),
      cantidad: item.cantidad,
      notasEspeciales: item.notasEspeciales || '',
    }));
    return api.guardarPedido(mesaId, itemsReq);
  };

  const handleVaciar = () => {
    if (cart.length === 0) return;
    askConfirm({
      title: 'Vaciar comanda',
      message: '¿Desea vaciar todos los platos de esta comanda? Esta acción no se puede deshacer.',
      confirmText: 'Vaciar comanda',
      onConfirm: () => {
        clearCart();
        showToast('La comanda quedó vacía.', 'info');
      },
    });
  };

  const handleEnviarCocina = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      const pedido = await persistPedido();
      await api.enviarACocina(pedido.idPedido);

      showToast(`Comanda enviada a cocina para ${activeTable}.`, 'success');
      if (onOrderSuccess) onOrderSuccess();
      if (onCloseMobile) onCloseMobile();
    } catch (err: any) {
      showToast(err.message || 'Error al enviar a cocina', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCobrar = async () => {
    if (error) return;

    setIsProcessing(true);
    try {
      const pedido = await persistPedido();

      const comprobante = await api.procesarCobro(pedido.idPedido, {
        tipoComprobante: tipoComprobante.toUpperCase(),
        documentoCliente: documentoCliente || null,
        metodoPago: metodoPago,
        montoRecibido: metodoPago === 'EFECTIVO' ? montoRecibidoNum : total,
      });

      showToast(`Cobro exitoso: ${comprobante.serieCorrelativo}`, 'success');

      const printItems = cart.map((item) => ({
        nombre: item.producto.nombre,
        cantidad: item.cantidad,
        precioUnitario: item.producto.precio,
        subtotal: item.cantidad * item.producto.precio,
        notasEspeciales: item.notasEspeciales || null,
      }));

      const ordenPrint: Orden = {
        id: String(comprobante.idComprobante),
        fecha_creacion: comprobante.fechaEmision,
        total: Number(comprobante.montoTotal),
        estado: 'pagado',
        tipo_comprobante: tipoComprobante,
        documento_cliente: documentoCliente || null,
        metodo_pago: metodoPago,
        metodoPago: metodoPago,
        monto_recibido: Number(comprobante.montoRecibido),
        montoRecibido: Number(comprobante.montoRecibido),
        vuelto: Number(comprobante.vuelto),
        mesa: activeTable,
        creado_por: user?.nombre || user?.email || 'Personal de caja',
        serie_correlativo: comprobante.serieCorrelativo,
        serieCorrelativo: comprobante.serieCorrelativo,
      };

      clearCart();
      setDocumentoCliente('');
      setMontoRecibido('');
      if (onCheckoutSuccess) onCheckoutSuccess({ orden: ordenPrint, items: printItems });
      if (onCloseMobile) onCloseMobile();
    } catch (err: any) {
      console.error(err);
      showToast(`Error al procesar cobro: ${err.message || 'Error desconocido'}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full h-full bg-white flex flex-col overflow-hidden shadow-sm">
      <div className="p-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="xl:hidden min-h-10 min-w-10 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg bg-white border border-slate-200"
              title="Volver a los platos"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <Receipt className="h-5 w-5 text-slate-700 shrink-0" />
          <h3 className="font-bold text-slate-800 tracking-tight text-xs uppercase truncate">Detalle del Pedido</h3>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={handleVaciar}
            className="min-h-10 px-3 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 font-semibold cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Vaciar
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center p-6">
            <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center mb-2.5">
              <Receipt className="h-7 w-7 text-slate-300 stroke-1" />
            </div>
            <p className="text-sm font-semibold text-slate-500">La orden está vacía</p>
            <p className="text-xs text-slate-400 mt-1">Toque los platos del menú para agregarlos aquí.</p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.producto.id}
              className="border-b border-slate-100 pb-2.5 space-y-1.5"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0 pr-2">
                  <h4 className="text-xs font-bold text-slate-800 leading-snug">
                    {item.producto.nombre}
                  </h4>
                  <span className="text-2xs text-slate-400 font-mono">
                    S/ {item.producto.precio.toFixed(2)} c/u
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center border border-slate-200 rounded-md bg-slate-50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => decrementQuantity(item.producto.id)}
                      className="min-h-10 min-w-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-2 text-xs font-black text-slate-800 min-w-6 text-center font-mono">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(item.producto)}
                      className="min-h-10 min-w-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-emerald-600 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs font-black text-slate-800 font-mono min-w-14 text-right">
                    S/ {(item.producto.precio * item.cantidad).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-2xs">
                <button
                  type="button"
                  onClick={() => setItemNotaAbierto(itemNotaAbierto === item.producto.id ? null : item.producto.id)}
                  className="min-h-10 text-slate-500 hover:text-sky-600 flex items-center gap-1 cursor-pointer font-semibold"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {item.notasEspeciales ? item.notasEspeciales : 'Agregar nota cocina'}
                </button>
              </div>
              {itemNotaAbierto === item.producto.id && (
                <input
                  type="text"
                  placeholder="Ej: sin ají, con limón aparte, bien cocido..."
                  value={item.notasEspeciales || ''}
                  onChange={(e) => updateItemNote(item.producto.id, e.target.value)}
                  className="w-full min-h-10 text-xs px-2 py-1 bg-amber-50/60 border border-amber-200 rounded text-slate-700 focus:outline-none focus:bg-white"
                />
              )}
            </div>
          ))
        )}
      </div>

      <div className="p-3.5 border-t border-slate-200 bg-slate-50 space-y-3 flex-shrink-0">
        <div className="flex justify-between items-center text-2xs gap-2">
          <span className="font-extrabold text-slate-400 uppercase tracking-wider">Mesa asignada</span>
          <span className="font-black text-slate-700 bg-slate-200 px-2 py-1 rounded whitespace-nowrap">
            {activeTable || 'Sin mesa'}
          </span>
        </div>

        {canCharge && (
        <>
        <div className="space-y-1">
          <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-wider block">Método de pago</span>
          <div className="grid grid-cols-4 gap-1 bg-white p-1 border border-slate-200 rounded-lg text-3xs font-bold text-center">
            {(['EFECTIVO', 'YAPE', 'PLIN', 'TARJETA'] as MetodoPago[]).map((metodo) => (
              <button
                key={metodo}
                type="button"
                onClick={() => setMetodoPago(metodo)}
                className={`min-h-10 rounded transition-colors uppercase cursor-pointer select-none ${
                  metodoPago === metodo
                    ? 'bg-emerald-600 text-white font-black'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {metodo}
              </button>
            ))}
          </div>
        </div>

        {metodoPago === 'EFECTIVO' && (
          <div className="grid grid-cols-2 gap-2 bg-white p-2 border border-slate-200 rounded-lg text-2xs">
            <div>
              <span className="block text-3xs font-bold text-slate-400 uppercase whitespace-nowrap">Paga con (S/)</span>
              <input
                type="number"
                placeholder={total.toFixed(2)}
                value={montoRecibido}
                onChange={(e) => setMontoRecibido(e.target.value)}
                className="w-full min-h-10 font-mono font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded px-2 py-1 mt-0.5 focus:outline-none"
              />
            </div>
            <div>
              <span className="block text-3xs font-bold text-slate-400 uppercase whitespace-nowrap">Vuelto</span>
              <div className="font-mono font-black text-sm text-emerald-600 mt-2">
                S/ {vuelto.toFixed(2)}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-1">
          <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-wider block">Comprobante</span>
          <div className="grid grid-cols-3 gap-1 bg-white p-1 border border-slate-200 rounded-lg text-3xs font-bold text-center">
            {(['ticket', 'boleta', 'factura'] as TipoComprobante[]).map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => {
                  setTipoComprobante(tipo);
                  setDocumentoCliente('');
                }}
                className={`min-h-10 rounded transition-colors uppercase cursor-pointer ${
                  tipoComprobante === tipo
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tipo}
              </button>
            ))}
          </div>
        </div>

        {tipoComprobante !== 'ticket' && (
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
              <User className="h-3 w-3" />
            </span>
            <input
              type="text"
              placeholder={tipoComprobante === 'factura' ? 'RUC (11 dígitos)' : 'DNI (8 dígitos)'}
              value={documentoCliente}
              onChange={(e) => setDocumentoCliente(e.target.value.replace(/\D/g, ''))}
              maxLength={tipoComprobante === 'factura' ? 11 : 8}
              className="w-full min-h-10 pl-7 pr-3 py-1 bg-white border border-slate-200 rounded text-xs focus:outline-none font-mono"
            />
          </div>
        )}
        </>
        )}

        {!canCharge && (
          <p className="text-[11px] text-center font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg px-2 py-2">
            El cobro lo registra caja. Desde este rol solo envías la comanda a cocina.
          </p>
        )}

        <div className="space-y-0.5 border-t border-slate-200 pt-2 font-mono text-2xs">
          <div className="flex justify-between text-slate-500">
            <span>Op. Gravada:</span>
            <span>S/ {(total / 1.18).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>IGV (18%):</span>
            <span>S/ {(total - total / 1.18).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-slate-900 border-t border-dashed border-slate-300 pt-1">
            <span>TOTAL:</span>
            <span>S/ {total.toFixed(2)}</span>
          </div>
        </div>

        <div className={`grid gap-2 pt-1 ${canCharge && canSendKitchen ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {canSendKitchen && (
            <button
              type="button"
              disabled={cart.length === 0 || isProcessing}
              onClick={handleEnviarCocina}
              className="min-h-11 py-2 px-2 rounded font-bold text-xs text-sky-700 bg-sky-100 hover:bg-sky-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Enviar pedido a pantalla de cocina"
            >
              <Send className="h-4 w-4" />
              A Cocina
            </button>
          )}

          {canCharge && (
            <button
              type="button"
              disabled={!!error || isProcessing}
              onClick={handleCobrar}
              className={`min-h-11 py-2 px-2 rounded font-bold text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                error
                  ? 'bg-slate-300 cursor-not-allowed text-slate-500'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <CreditCard className="h-4 w-4" />
              {isProcessing ? 'Procesando...' : `Cobrar S/ ${total.toFixed(2)}`}
            </button>
          )}
        </div>

        {canCharge && error && cart.length > 0 && (
          <p className="text-3xs text-red-500 text-center font-bold uppercase tracking-wider">{error}</p>
        )}
      </div>
    </div>
  );
};

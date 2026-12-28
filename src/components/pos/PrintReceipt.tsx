import React from 'react';
import type { Orden } from '../../types/database';
import { isDemoMode } from '../../demo/mode';
import { useBusiness } from '../../hooks/useBusiness';

interface PrintReceiptProps {
  printData?: {
    orden: Orden;
    items: {
      nombre: string;
      cantidad: number;
      precioUnitario: number;
      subtotal: number;
      notasEspeciales?: string | null;
    }[];
  } | null;
  orden?: Orden;
  items?: {
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
    notasEspeciales?: string | null;
  }[];
}

export const PrintReceipt: React.FC<PrintReceiptProps> = ({ printData, orden: propOrden, items: propItems }) => {
  const { business } = useBusiness();
  const activeOrden = propOrden || printData?.orden;
  const activeItems = propItems || printData?.items;

  if (!activeOrden || !activeItems) return null;

  const orden = activeOrden;
  const items = activeItems;
  const fecha = new Date(orden.fecha_creacion).toLocaleString('es-PE', {
    timeZone: 'America/Lima',
  });
  const serie = orden.serieCorrelativo || orden.serie_correlativo || String(orden.id);
  const atendido = orden.creado_por || 'Personal de caja';
  const metodo = orden.metodoPago || orden.metodo_pago || 'EFECTIVO';
  const recibido = Number(orden.montoRecibido ?? orden.monto_recibido ?? orden.total);
  const vuelto = Number(orden.vuelto ?? 0);

  return (
    <div id="print-area" className="hidden print:block w-[80mm] p-4 bg-white text-black font-mono text-xs leading-normal">
      <div className="text-center border-b border-dashed border-black pb-3 mb-3">
        <h1 className="text-sm font-bold uppercase">{business.nombre}</h1>
        <p>{business.direccion}</p>
        <p>Telf: {business.telefono}</p>
        <p>RUC: {business.ruc}</p>
        <p className="font-bold mt-2 uppercase">
          {String(orden.tipo_comprobante).toLowerCase() === 'ticket'
            ? 'TICKET DE CONTROL'
            : String(orden.tipo_comprobante).toLowerCase() === 'boleta'
              ? 'BOLETA DE VENTA ELECTRONICA'
              : 'FACTURA ELECTRONICA'}
        </p>
        <p className="text-2xs font-bold">{serie}</p>
      </div>

      <div className="space-y-1 mb-3 border-b border-dashed border-black pb-3">
        <p><strong>Fecha:</strong> {fecha}</p>
        <p><strong>Atendido por:</strong> {atendido}</p>
        {orden.mesa && (
          <p><strong>Mesa:</strong> {orden.mesa}</p>
        )}
        {orden.documento_cliente && (
          <p>
            <strong>{String(orden.tipo_comprobante).toLowerCase() === 'factura' ? 'RUC:' : 'DNI/RUC:'}</strong>{' '}
            {orden.documento_cliente}
          </p>
        )}
        <p><strong>Pago:</strong> {metodo}</p>
        <p><strong>Estado:</strong> {String(orden.estado).toUpperCase()}</p>
      </div>

      <div className="mb-3 border-b border-dashed border-black pb-3">
        <div className="flex justify-between font-bold border-b border-black pb-1 mb-1">
          <span className="w-1/12 text-left">Cant</span>
          <span className="w-7/12 text-left">Plato</span>
          <span className="w-4/12 text-right">Total</span>
        </div>
        <div className="space-y-1">
          {items.map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between items-start">
                <span className="w-1/12 text-left">{item.cantidad}</span>
                <span className="w-7/12 text-left leading-tight">{item.nombre}</span>
                <span className="w-4/12 text-right">S/ {item.subtotal.toFixed(2)}</span>
              </div>
              {item.notasEspeciales && (
                <p className="pl-4 text-[10px]">Nota: {item.notasEspeciales}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1 text-right mb-4">
        <div className="flex justify-between">
          <span>Op. Gravada:</span>
          <span>S/ {(orden.total / 1.18).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>IGV (18%):</span>
          <span>S/ {(orden.total - orden.total / 1.18).toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-sm border-t border-black pt-1">
          <span>TOTAL:</span>
          <span>S/ {orden.total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Recibido:</span>
          <span>S/ {recibido.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Vuelto:</span>
          <span>S/ {vuelto.toFixed(2)}</span>
        </div>
      </div>

      <div className="text-center pt-2 border-t border-dashed border-black">
        <p className="font-bold">Gracias por su preferencia</p>
        <p className="text-3xs mt-1">
          {isDemoMode()
            ? 'DEMO: comprobante simulado. No enviado a SUNAT ni a un operador electronico.'
            : 'Este comprobante no es valido para SUNAT salvo formalizacion de Boleta/Factura.'}
        </p>
      </div>
    </div>
  );
};

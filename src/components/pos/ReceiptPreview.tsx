import React from 'react';
import { Printer, X } from 'lucide-react';
import type { Orden } from '../../types/database';
import { useBusiness } from '../../hooks/useBusiness';

interface ReceiptPreviewProps {
  orden: Orden;
  items: {
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
    notasEspeciales?: string | null;
  }[];
  onPrint: () => void;
  onClose: () => void;
}

export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ orden, items, onPrint, onClose }) => {
  const { business } = useBusiness();
  const serie = orden.serieCorrelativo || orden.serie_correlativo || String(orden.id);
  const metodo = orden.metodoPago || orden.metodo_pago || 'EFECTIVO';
  const recibido = Number(orden.montoRecibido ?? orden.monto_recibido ?? orden.total);
  const vuelto = Number(orden.vuelto ?? 0);

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Comprobante emitido</p>
            <h3 className="font-black text-slate-900 text-base">{serie}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 min-w-10 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
            title="Cerrar vista previa"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-sm">
          <div className="text-center">
            <p className="font-black uppercase text-slate-900">{business.nombre}</p>
            <p className="text-xs text-slate-500">{business.direccion}</p>
            <p className="text-xs text-slate-500">RUC {business.ruc}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
            <div className="flex justify-between"><span className="text-slate-500">Atendido por</span><span className="font-bold">{orden.creado_por || 'Personal de caja'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Mesa</span><span className="font-bold">{orden.mesa || 'Salón'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Método de pago</span><span className="font-bold">{metodo}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Monto recibido</span><span className="font-bold">S/ {recibido.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Vuelto</span><span className="font-bold text-emerald-700">S/ {vuelto.toFixed(2)}</span></div>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {items.map((item, index) => (
              <div key={index} className="flex justify-between text-xs">
                <span>{item.cantidad}x {item.nombre}</span>
                <span className="font-bold">S/ {item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between font-black">
            <span>Total</span>
            <span>S/ {Number(orden.total).toFixed(2)}</span>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="flex-1 min-h-11 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Printer className="h-4 w-4" /> Imprimir ticket
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold"
          >
            Volver al salón
          </button>
        </div>
      </div>
    </div>
  );
};

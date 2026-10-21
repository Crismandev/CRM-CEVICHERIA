export interface Producto {
  id: string | number;
  nombre: string;
  precio: number;
  stock_disponible?: number;
  categoria: string;
  activo: boolean;
  disponible?: boolean;
  created_at?: string;
}

export type TipoComprobante = 'ticket' | 'boleta' | 'factura' | 'TICKET' | 'BOLETA' | 'FACTURA';
export type MetodoPago = 'EFECTIVO' | 'YAPE' | 'PLIN' | 'TARJETA';
export type EstadoOrden = 'pagado' | 'anulado' | 'EMITIDO' | 'ANULADO' | string;

export interface Insumo {
  id?: number;
  idInsumo?: number;
  nombre?: string;
  nombreInsumo?: string;
  stockActual: number;
  stockMinimo: number;
  unidadMedida: string;
  costoUnitario: number;
  esCritico?: boolean;
}

export interface Receta {
  id?: number;
  idReceta?: number;
  idProducto: number;
  nombreProducto?: string;
  idInsumo: number;
  nombreInsumo?: string;
  unidadMedidaInsumo?: string;
  cantidadRequerida: number;
  insumo?: Insumo;
}

export interface TurnoCaja {
  idTurno: number;
  idUsuario?: number;
  fechaApertura: string;
  montoApertura: number;
  fechaCierre?: string | null;
  montoEsperado: number;
  montoContado?: number | null;
  diferencia?: number | null;
  estado: 'ABIERTO' | 'CERRADO';
}

export interface Orden {
  id: string;
  idPedido?: number;
  fecha_creacion: string;
  total: number;
  estado: EstadoOrden;
  tipo_comprobante: TipoComprobante;
  documento_cliente: string | null;
  metodo_pago?: MetodoPago;
  metodoPago?: MetodoPago;
  monto_recibido?: number;
  montoRecibido?: number;
  vuelto?: number;
  mesa?: string | null;
  creado_por?: string | null;
  serie_correlativo?: string;
  serieCorrelativo?: string;
  created_at?: string;
}

export interface OrdenDetalle {
  id: string | number;
  orden_id?: string | number;
  producto_id?: string | number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  notas_especiales?: string | null;
  notasEspeciales?: string | null;
  estado_cocina?: string;
  estadoCocina?: string;
  created_at?: string;
  productos?: {
    nombre: string;
  };
}

export interface CartItem {
  producto: Producto;
  cantidad: number;
  notasEspeciales?: string;
}

export interface Mesa {
  id: number;
  idMesa?: number;
  numero?: number;
  nombre: string;
  capacidad?: number;
  estado: 'libre' | 'ocupada' | 'LIBRE' | 'OCUPADA' | 'EN_COBRANZA' | string;
  atendido_por?: string | null;
  atendidoPor?: string | null;
  atendidoPorNombre?: string | null;
  created_at?: string;
}

export interface Perfil {
  id: string | number;
  idUsuario?: number;
  nombre?: string;
  email: string;
  rol: 'ADMINISTRADOR' | 'CAJERO' | 'MOZO' | 'admin' | 'mesero' | string;
  activo?: boolean;
  fecha_creacion?: string;
  created_at?: string;
}

export interface DetalleCocina {
  idDetalle: number;
  idPedido: number;
  numeroMesa: number;
  nombreMesa: string;
  nombreProducto: string;
  cantidad: number;
  notasEspeciales: string | null;
  estadoCocina: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO';
  fechaHoraPedido: string;
}

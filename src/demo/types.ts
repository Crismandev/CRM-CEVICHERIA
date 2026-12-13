export interface DemoUser {
  idUsuario: number;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  fechaCreacion: string;
}

export interface DemoMesa {
  idMesa: number;
  numero: number;
  nombre: string;
  capacidad: number;
  estado: string;
  atendidoPorNombre: string | null;
}

export interface DemoProducto {
  idProducto: number;
  nombre: string;
  precio: number;
  categoria: string;
  disponible: boolean;
  stockDisponible: number;
}

export interface DemoInsumo {
  idInsumo: number;
  nombreInsumo: string;
  stockActual: number;
  stockMinimo: number;
  unidadMedida: string;
  costoUnitario: number;
}

export interface DemoReceta {
  idReceta: number;
  idProducto: number;
  idInsumo: number;
  cantidadRequerida: number;
}

export type EstadoCocina = 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO';

export interface DemoDetalle {
  idDetalle: number;
  idProducto: number;
  cantidad: number;
  precioUnitario: number;
  notasEspeciales: string | null;
  estadoCocina: EstadoCocina;
}

export interface DemoPedido {
  idPedido: number;
  idMesa: number;
  idUsuario: number;
  fechaHora: string;
  estado: string;
  detalles: DemoDetalle[];
}

export interface DemoLinea {
  id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  notasEspeciales: string | null;
  productos: { nombre: string };
}

export interface DemoConsumo {
  idInsumo: number;
  cantidad: number;
}

export interface DemoComprobante {
  idComprobante: number;
  idPedido: number;
  idTurno: number | null;
  tipoComprobante: string;
  serieCorrelativo: string;
  documentoCliente: string | null;
  montoTotal: number;
  igv: number;
  subtotal: number;
  metodoPago: string;
  montoRecibido: number;
  vuelto: number;
  estado: 'EMITIDO' | 'ANULADO';
  fechaEmision: string;
  idMesa: number;
  lineas: DemoLinea[];
  consumos: DemoConsumo[];
  xml: string;
}

export interface DemoTurno {
  idTurno: number;
  idUsuario: number;
  fechaApertura: string;
  montoApertura: number;
  fechaCierre: string | null;
  montoEsperado: number;
  montoContado: number | null;
  diferencia: number | null;
  estado: 'ABIERTO' | 'CERRADO';
}

export interface DemoSeries {
  serie: string;
  ultimo: number;
}

export interface DemoState {
  seq: {
    mesa: number;
    producto: number;
    insumo: number;
    receta: number;
    pedido: number;
    detalle: number;
    comprobante: number;
    usuario: number;
    turno: number;
    linea: number;
  };
  series: Record<string, DemoSeries>;
  usuarios: DemoUser[];
  mesas: DemoMesa[];
  productos: DemoProducto[];
  insumos: DemoInsumo[];
  recetas: DemoReceta[];
  pedidos: DemoPedido[];
  comprobantes: DemoComprobante[];
  turno: DemoTurno | null;
}

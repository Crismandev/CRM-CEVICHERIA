import { atLocal, isSameLocalDay, money, splitIgv } from './money';
import type {
  DemoComprobante,
  DemoConsumo,
  DemoInsumo,
  DemoLinea,
  DemoProducto,
  DemoReceta,
  DemoState,
} from './types';
import { buildDemoXml } from './xml';

const PRODUCTOS: Array<[string, number, string, number]> = [
  ['Ceviche Clasico de Corvina', 32, 'Ceviches', 40],
  ['Ceviche Mixto Tradicional', 36, 'Ceviches', 36],
  ['Ceviche de Lenguado Exclusivo', 42, 'Ceviches', 22],
  ['Leche de Tigre Marina', 18, 'Entradas', 48],
  ['Chicharron de Calamar Crocante', 28, 'Entradas', 30],
  ['Chicharron de Pescado', 26, 'Entradas', 28],
  ['Causa Limena con Pulpa de Cangrejo', 24, 'Entradas', 18],
  ['Tequenos Marinos con Salsa Guacamole (8 und)', 20, 'Entradas', 24],
  ['Choritos a la Chalaca (6 und)', 19, 'Entradas', 20],
  ['Arroz con Mariscos a la Portada', 34, 'Platos de Fondo', 26],
  ['Chaufa Marino con Pescado y Mariscos', 32, 'Platos de Fondo', 24],
  ['Jalea Mixta Familiar', 45, 'Platos de Fondo', 16],
  ['Lomo Saltado Criollo', 28, 'Platos de Fondo', 22],
  ['1/4 Pollo a la Brasa', 22, 'Parrillas', 30],
  ['Cafe Americano', 7, 'Bebidas', 50],
  ['Parihuela Especial Concentrada', 38, 'Platos de Fondo', 14],
  ['Sudado de Corvina al Vino Blanco', 39, 'Platos de Fondo', 18],
  ['Tiradito Tradicional en Crema de Aji Amarillo', 34, 'Ceviches', 20],
  ['Chicha Morada Artesanal - Jarra 1L', 14, 'Bebidas', 40],
  ['Chicha Morada - Vaso 350ml', 5, 'Bebidas', 80],
  ['Limonada Frozen Natural - Jarra 1L', 15, 'Bebidas', 36],
  ['Cerveza Pilsen Callao 620ml', 11, 'Bebidas', 48],
  ['Cerveza Cusquena Dorada 620ml', 12, 'Bebidas', 42],
  ['Inca Kola Sabor Original 500ml', 6, 'Bebidas', 60],
  ['Coca Cola Original 500ml', 6, 'Bebidas', 60],
  ['Suspiro a la Limena Porteno', 12, 'Postres', 15],
  ['Crema Volteada Casera', 10, 'Postres', 18],
];

const INSUMOS: Array<[string, number, number, string, number]> = [
  ['Filete de Corvina Fresco', 25000, 5000, 'g', 0.042],
  ['Filete de Lenguado Fresco', 15000, 3000, 'g', 0.065],
  ['Calamar Fresco Limpio', 20000, 4000, 'g', 0.025],
  ['Langostinos Desvenados', 12000, 2500, 'g', 0.048],
  ['Pulpo Precocido', 8000, 1500, 'g', 0.055],
  ['Conchas de Abanico', 12, 20, 'unidad', 1.8],
  ['Limon Sutil Seleccionado', 30000, 6000, 'g', 0.006],
  ['Cebolla Roja Picada', 25000, 5000, 'g', 0.0035],
  ['Aji Limo Picado', 4000, 800, 'g', 0.015],
  ['Culantro Fresco Picado', 350, 600, 'g', 0.008],
  ['Camote Glaseado', 150, 30, 'unidad', 0.8],
  ['Choclo Desgranado Cocido', 18000, 3500, 'g', 0.009],
  ['Maiz Cancha Serrana', 12000, 2000, 'g', 0.0075],
  ['Yuca Sancochada', 22000, 4000, 'g', 0.0045],
  ['Arroz Cocido Especial', 35000, 7000, 'g', 0.003],
  ['Maiz Morado Seco', 10000, 2000, 'g', 0.0085],
  ['Esencia de Chicha Morada', 50000, 8000, 'ml', 0.004],
];

const RECETAS: Array<[string, Array<[string, number]>]> = [
  ['Ceviche Clasico de Corvina', [
    ['Filete de Corvina Fresco', 200],
    ['Limon Sutil Seleccionado', 120],
    ['Cebolla Roja Picada', 60],
    ['Aji Limo Picado', 15],
    ['Camote Glaseado', 1],
    ['Choclo Desgranado Cocido', 50],
  ]],
  ['Ceviche Mixto Tradicional', [
    ['Filete de Corvina Fresco', 120],
    ['Calamar Fresco Limpio', 50],
    ['Langostinos Desvenados', 40],
    ['Pulpo Precocido', 30],
    ['Limon Sutil Seleccionado', 130],
    ['Cebolla Roja Picada', 60],
    ['Aji Limo Picado', 15],
    ['Camote Glaseado', 1],
    ['Choclo Desgranado Cocido', 50],
  ]],
  ['Ceviche de Lenguado Exclusivo', [
    ['Filete de Lenguado Fresco', 220],
    ['Limon Sutil Seleccionado', 120],
    ['Cebolla Roja Picada', 60],
    ['Aji Limo Picado', 15],
    ['Camote Glaseado', 1],
    ['Choclo Desgranado Cocido', 50],
  ]],
  ['Leche de Tigre Marina', [
    ['Filete de Corvina Fresco', 80],
    ['Calamar Fresco Limpio', 30],
    ['Limon Sutil Seleccionado', 100],
    ['Cebolla Roja Picada', 30],
    ['Choclo Desgranado Cocido', 40],
  ]],
  ['Chicharron de Calamar Crocante', [
    ['Calamar Fresco Limpio', 250],
    ['Yuca Sancochada', 120],
    ['Cebolla Roja Picada', 40],
    ['Limon Sutil Seleccionado', 30],
  ]],
  ['Arroz con Mariscos a la Portada', [
    ['Arroz Cocido Especial', 280],
    ['Calamar Fresco Limpio', 60],
    ['Langostinos Desvenados', 50],
    ['Pulpo Precocido', 40],
    ['Cebolla Roja Picada', 30],
  ]],
  ['Jalea Mixta Familiar', [
    ['Filete de Corvina Fresco', 200],
    ['Calamar Fresco Limpio', 180],
    ['Langostinos Desvenados', 100],
    ['Yuca Sancochada', 250],
    ['Cebolla Roja Picada', 80],
    ['Limon Sutil Seleccionado', 60],
  ]],
  ['Chicha Morada Artesanal - Jarra 1L', [
    ['Esencia de Chicha Morada', 1000],
  ]],
];

function mustId(map: Map<string, number>, name: string): number {
  const id = map.get(name);
  if (!id) throw new Error(`Dato demo incompleto: ${name}`);
  return id;
}

function consumir(
  insumos: DemoInsumo[],
  recetas: DemoReceta[],
  idProducto: number,
  cantidad: number,
): DemoConsumo[] {
  const consumos: DemoConsumo[] = [];
  for (const receta of recetas.filter((item) => item.idProducto === idProducto)) {
    const total = receta.cantidadRequerida * cantidad;
    const insumo = insumos.find((item) => item.idInsumo === receta.idInsumo);
    if (!insumo) continue;
    insumo.stockActual = money(insumo.stockActual - total);
    const previo = consumos.find((item) => item.idInsumo === insumo.idInsumo);
    if (previo) previo.cantidad = money(previo.cantidad + total);
    else consumos.push({ idInsumo: insumo.idInsumo, cantidad: money(total) });
  }
  return consumos;
}

function linea(id: number, producto: DemoProducto, cantidad: number, nota: string | null): DemoLinea {
  return {
    id,
    cantidad,
    precio_unitario: producto.precio,
    subtotal: money(producto.precio * cantidad),
    notasEspeciales: nota,
    productos: { nombre: producto.nombre },
  };
}

export function createSeed(): DemoState {
  const productos: DemoProducto[] = PRODUCTOS.map(([nombre, precio, categoria, stock], index) => ({
    idProducto: index + 1,
    nombre,
    precio,
    categoria,
    disponible: true,
    stockDisponible: stock,
  }));

  const insumos: DemoInsumo[] = INSUMOS.map(([nombre, stock, minimo, unidad, costo], index) => ({
    idInsumo: index + 1,
    nombreInsumo: nombre,
    stockActual: stock,
    stockMinimo: minimo,
    unidadMedida: unidad,
    costoUnitario: costo,
  }));

  const productoId = new Map(productos.map((item) => [item.nombre, item.idProducto]));
  const insumoId = new Map(insumos.map((item) => [item.nombreInsumo, item.idInsumo]));
  const recetas: DemoReceta[] = [];
  for (const [plato, items] of RECETAS) {
    for (const [insumo, cantidad] of items) {
      recetas.push({
        idReceta: recetas.length + 1,
        idProducto: mustId(productoId, plato),
        idInsumo: mustId(insumoId, insumo),
        cantidadRequerida: cantidad,
      });
    }
  }

  const producto = (nombre: string) => {
    const found = productos.find((item) => item.nombre === nombre);
    if (!found) throw new Error(`Dato demo incompleto: ${nombre}`);
    return found;
  };

  let lineaSeq = 1;
  let comprobanteSeq = 1;
  const series: DemoState['series'] = {
    TICKET: { serie: 'T001', ultimo: 0 },
    BOLETA: { serie: 'B001', ultimo: 0 },
    FACTURA: { serie: 'F001', ultimo: 0 },
  };

  const emitir = (
    tipo: string,
    productoNombre: string,
    cantidad: number,
    nota: string | null,
    metodo: string,
    recibido: number,
    documento: string | null,
    idMesa: number,
    cuando: string,
    estado: 'EMITIDO' | 'ANULADO',
  ): DemoComprobante => {
    const plato = producto(productoNombre);
    const total = money(plato.precio * cantidad);
    const impuestos = splitIgv(total);
    const serie = series[tipo];
    serie.ultimo += 1;
    const lineas = [linea(lineaSeq, plato, cantidad, nota)];
    lineaSeq += 1;
    const consumos = estado === 'EMITIDO' ? consumir(insumos, recetas, plato.idProducto, cantidad) : [];
    const comprobante: DemoComprobante = {
      idComprobante: comprobanteSeq,
      idPedido: 1000 + comprobanteSeq,
      idTurno: 1,
      tipoComprobante: tipo,
      serieCorrelativo: `${serie.serie}-${String(serie.ultimo).padStart(8, '0')}`,
      documentoCliente: documento,
      montoTotal: total,
      igv: impuestos.igv,
      subtotal: impuestos.subtotal,
      metodoPago: metodo,
      montoRecibido: recibido,
      vuelto: metodo === 'EFECTIVO' ? money(Math.max(0, recibido - total)) : 0,
      estado,
      fechaEmision: cuando,
      idMesa,
      lineas,
      consumos,
      xml: '',
    };
    comprobante.xml = buildDemoXml(comprobante);
    comprobanteSeq += 1;
    return comprobante;
  };

  const comprobantes: DemoComprobante[] = [
    emitir('TICKET', 'Chicharron de Calamar Crocante', 1, null, 'EFECTIVO', 30, null, 1, atLocal(1, 13, 20), 'EMITIDO'),
    emitir('TICKET', 'Ceviche Clasico de Corvina', 1, 'Sin camote', 'EFECTIVO', 50, null, 2, atLocal(0, 11, 10), 'EMITIDO'),
    emitir('BOLETA', 'Ceviche Mixto Tradicional', 1, null, 'YAPE', 36, '45678912', 4, atLocal(0, 12, 35), 'EMITIDO'),
    emitir('FACTURA', 'Jalea Mixta Familiar', 1, null, 'TARJETA', 45, '20999999991', 6, atLocal(0, 13, 5), 'EMITIDO'),
    emitir('TICKET', 'Leche de Tigre Marina', 1, null, 'EFECTIVO', 20, null, 9, atLocal(0, 13, 40), 'ANULADO'),
  ];

  const ceviche = producto('Ceviche Clasico de Corvina');
  const leche = producto('Leche de Tigre Marina');
  const jalea = producto('Jalea Mixta Familiar');
  const chicha = producto('Chicha Morada Artesanal - Jarra 1L');
  const arroz = producto('Arroz con Mariscos a la Portada');
  const lomo = producto('Lomo Saltado Criollo');
  const pollo = producto('1/4 Pollo a la Brasa');

  const mesas = Array.from({ length: 22 }, (_, index) => {
    const numero = index + 1;
    return {
      idMesa: numero,
      numero,
      nombre: `Mesa ${numero}`,
      capacidad: 4,
      estado: 'LIBRE',
      atendidoPorNombre: null as string | null,
    };
  });

  const ocupar = (numero: number, estado: string, mozo: string) => {
    const mesa = mesas.find((item) => item.numero === numero);
    if (!mesa) return;
    mesa.estado = estado;
    mesa.atendidoPorNombre = mozo;
  };
  ocupar(3, 'OCUPADA', 'Christian Porras');
  ocupar(5, 'OCUPADA', 'Christian Porras');
  ocupar(8, 'EN_COBRANZA', 'David Anton');
  ocupar(12, 'OCUPADA', 'Christian Porras');

  const pedidos: DemoState['pedidos'] = [
    {
      idPedido: 1,
      idMesa: 3,
      idUsuario: 3,
      fechaHora: atLocal(0, 13, 50),
      estado: 'ENVIADO_COCINA',
      detalles: [
        {
          idDetalle: 1,
          idProducto: ceviche.idProducto,
          cantidad: 1,
          precioUnitario: ceviche.precio,
          notasEspeciales: 'Sin ají, limón aparte',
          estadoCocina: 'PENDIENTE',
        },
        {
          idDetalle: 2,
          idProducto: leche.idProducto,
          cantidad: 2,
          precioUnitario: leche.precio,
          notasEspeciales: null,
          estadoCocina: 'EN_PREPARACION',
        },
      ],
    },
    {
      idPedido: 2,
      idMesa: 12,
      idUsuario: 3,
      fechaHora: atLocal(0, 13, 55),
      estado: 'ENVIADO_COCINA',
      detalles: [
        {
          idDetalle: 3,
          idProducto: jalea.idProducto,
          cantidad: 1,
          precioUnitario: jalea.precio,
          notasEspeciales: 'Ají aparte',
          estadoCocina: 'PENDIENTE',
        },
        {
          idDetalle: 4,
          idProducto: chicha.idProducto,
          cantidad: 1,
          precioUnitario: chicha.precio,
          notasEspeciales: null,
          estadoCocina: 'PENDIENTE',
        },
      ],
    },
    {
      idPedido: 4,
      idMesa: 5,
      idUsuario: 3,
      fechaHora: atLocal(0, 13, 42),
      estado: 'ENVIADO_COCINA',
      detalles: [
        {
          idDetalle: 6,
          idProducto: lomo.idProducto,
          cantidad: 1,
          precioUnitario: lomo.precio,
          notasEspeciales: 'Sin cebolla',
          estadoCocina: 'EN_PREPARACION',
        },
        {
          idDetalle: 7,
          idProducto: pollo.idProducto,
          cantidad: 1,
          precioUnitario: pollo.precio,
          notasEspeciales: null,
          estadoCocina: 'PENDIENTE',
        },
      ],
    },
    {
      idPedido: 3,
      idMesa: 8,
      idUsuario: 2,
      fechaHora: atLocal(0, 13, 20),
      estado: 'EN_COBRANZA',
      detalles: [
        {
          idDetalle: 5,
          idProducto: arroz.idProducto,
          cantidad: 1,
          precioUnitario: arroz.precio,
          notasEspeciales: null,
          estadoCocina: 'LISTO',
        },
      ],
    },
  ];

  const efectivoHoy = comprobantes
    .filter((item) => item.estado === 'EMITIDO' && item.metodoPago === 'EFECTIVO' && isSameLocalDay(item.fechaEmision))
    .reduce((sum, item) => sum + item.montoTotal, 0);

  return {
    seq: {
      mesa: 22,
      producto: productos.length,
      insumo: insumos.length,
      receta: recetas.length,
      pedido: 4,
      detalle: 7,
      comprobante: comprobantes.length,
      usuario: 4,
      turno: 1,
      linea: lineaSeq - 1,
    },
    series,
    usuarios: [
      {
        idUsuario: 1,
        nombre: 'Cristhian Mantilla',
        email: 'admin@elpuerto.com',
        rol: 'ADMINISTRADOR',
        activo: true,
        fechaCreacion: '2026-03-02T15:00:00.000Z',
      },
      {
        idUsuario: 2,
        nombre: 'David Anton',
        email: 'cajero@elpuerto.com',
        rol: 'CAJERO',
        activo: true,
        fechaCreacion: '2026-03-02T15:05:00.000Z',
      },
      {
        idUsuario: 3,
        nombre: 'Christian Porras',
        email: 'mozo@elpuerto.com',
        rol: 'MOZO',
        activo: true,
        fechaCreacion: '2026-03-04T15:10:00.000Z',
      },
      {
        idUsuario: 4,
        nombre: 'Rosa Quispe',
        email: 'cocina@elpuerto.com',
        rol: 'COCINA',
        activo: true,
        fechaCreacion: '2026-04-11T15:20:00.000Z',
      },
    ],
    mesas,
    productos,
    insumos,
    recetas,
    pedidos,
    comprobantes,
    turno: {
      idTurno: 1,
      idUsuario: 2,
      fechaApertura: atLocal(0, 10, 0),
      montoApertura: 150,
      fechaCierre: null,
      montoEsperado: money(150 + efectivoHoy),
      montoContado: null,
      diferencia: null,
      estado: 'ABIERTO',
    },
  };
}

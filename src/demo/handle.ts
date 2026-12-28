import { defaultCategory, readBusinessConfig } from '../config/business';
import { isSameLocalDay, money, splitIgv } from './money';
import { readDemoUser } from './session';
import { commitDemoState, findDemoComprobante, getDemoState, replaceDemoState } from './store';
import type { DemoDetalle, DemoPedido, DemoState } from './types';
import { buildDemoXml } from './xml';

const OPEN_PEDIDO = ['ABIERTO', 'ENVIADO_COCINA', 'EN_COBRANZA'];
const STAFF = ['ADMINISTRADOR', 'CAJERO', 'MOZO'];

function role(): string {
  return (readDemoUser()?.rol || 'MOZO').toUpperCase();
}

function allow(roles: string[]): void {
  if (!roles.includes(role())) {
    throw new Error('Acceso denegado: No cuenta con permisos para este recurso.');
  }
}

function actor() {
  const session = readDemoUser();
  return {
    id: session?.id ?? 3,
    nombre: session?.nombre ?? 'Mesero demo',
  };
}

function mesaOrThrow(state: DemoState, idMesa: number) {
  const mesa = state.mesas.find((item) => item.idMesa === idMesa);
  if (!mesa) throw new Error('Mesa no encontrada.');
  return mesa;
}

function productoOrThrow(state: DemoState, idProducto: number) {
  const producto = state.productos.find((item) => item.idProducto === idProducto);
  if (!producto) throw new Error('Producto no encontrado.');
  return producto;
}

function pedidoResponse(state: DemoState, pedido: DemoPedido) {
  const mesa = state.mesas.find((item) => item.idMesa === pedido.idMesa);
  const usuario = state.usuarios.find((item) => item.idUsuario === pedido.idUsuario);
  const items = pedido.detalles.map((detalle) => {
    const producto = state.productos.find((item) => item.idProducto === detalle.idProducto);
    return {
      idDetalle: detalle.idDetalle,
      idProducto: detalle.idProducto,
      nombreProducto: producto?.nombre ?? 'Plato',
      precioUnitario: detalle.precioUnitario,
      cantidad: detalle.cantidad,
      subtotal: money(detalle.precioUnitario * detalle.cantidad),
      notasEspeciales: detalle.notasEspeciales,
      estadoCocina: detalle.estadoCocina,
    };
  });
  return {
    idPedido: pedido.idPedido,
    idMesa: pedido.idMesa,
    numeroMesa: mesa?.numero ?? pedido.idMesa,
    nombreMesa: mesa?.nombre ?? `Mesa ${pedido.idMesa}`,
    idUsuario: pedido.idUsuario,
    nombreUsuario: usuario?.nombre ?? '',
    fechaHora: pedido.fechaHora,
    estado: pedido.estado,
    total: money(items.reduce((sum, item) => sum + item.subtotal, 0)),
    items,
  };
}

function insumoDto(insumo: DemoState['insumos'][number]) {
  return {
    idInsumo: insumo.idInsumo,
    nombreInsumo: insumo.nombreInsumo,
    stockActual: insumo.stockActual,
    stockMinimo: insumo.stockMinimo,
    unidadMedida: insumo.unidadMedida,
    costoUnitario: insumo.costoUnitario,
    esCritico: insumo.stockActual <= insumo.stockMinimo,
  };
}

function comprobanteDto(state: DemoState, comprobante: DemoState['comprobantes'][number]) {
  const mesa = state.mesas.find((item) => item.idMesa === comprobante.idMesa);
  return {
    idComprobante: comprobante.idComprobante,
    idPedido: comprobante.idPedido,
    idTurno: comprobante.idTurno,
    tipoComprobante: comprobante.tipoComprobante,
    serieCorrelativo: comprobante.serieCorrelativo,
    documentoCliente: comprobante.documentoCliente,
    montoTotal: comprobante.montoTotal,
    igv: comprobante.igv,
    subtotal: comprobante.subtotal,
    metodoPago: comprobante.metodoPago,
    montoRecibido: comprobante.montoRecibido,
    vuelto: comprobante.vuelto,
    estado: comprobante.estado,
    fechaEmision: comprobante.fechaEmision,
    numeroMesa: mesa?.numero ?? null,
    nombreMesa: mesa?.nombre ?? null,
  };
}

function usuarioDto(usuario: DemoState['usuarios'][number]) {
  return {
    idUsuario: usuario.idUsuario,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    activo: usuario.activo,
    fechaCreacion: usuario.fechaCreacion,
  };
}

function nextSerie(state: DemoState, tipo: string): string {
  const serie = state.series[tipo] ?? state.series.TICKET;
  serie.ultimo += 1;
  return `${serie.serie}-${String(serie.ultimo).padStart(8, '0')}`;
}

function activePedido(state: DemoState, idMesa: number): DemoPedido | undefined {
  return state.pedidos.find((pedido) => pedido.idMesa === idMesa && OPEN_PEDIDO.includes(pedido.estado));
}

function planConsumo(state: DemoState, detalles: DemoDetalle[]) {
  const needed = new Map<number, number>();
  for (const detalle of detalles) {
    for (const receta of state.recetas.filter((item) => item.idProducto === detalle.idProducto)) {
      needed.set(
        receta.idInsumo,
        money((needed.get(receta.idInsumo) ?? 0) + receta.cantidadRequerida * detalle.cantidad),
      );
    }
  }
  for (const [idInsumo, cantidad] of needed) {
    const insumo = state.insumos.find((item) => item.idInsumo === idInsumo);
    if (insumo && insumo.stockActual < cantidad) {
      throw new Error(`Stock insuficiente de ${insumo.nombreInsumo}.`);
    }
  }
  return [...needed.entries()].map(([idInsumo, cantidad]) => ({ idInsumo, cantidad }));
}

/**
 * Responde como el API de Spring, pero solo con datos de esta pestaña.
 * No abre red: SUNAT, correo y pasarelas no se contactan.
 */
function dispatchDemo(endpoint: string, options: RequestInit = {}): unknown {
  const method = (options.method || 'GET').toUpperCase();
  const queryIndex = endpoint.indexOf('?');
  const path = queryIndex >= 0 ? endpoint.slice(0, queryIndex) : endpoint;
  const params = new URLSearchParams(queryIndex >= 0 ? endpoint.slice(queryIndex + 1) : '');
  const body = typeof options.body === 'string' && options.body ? JSON.parse(options.body) as Record<string, unknown> : {};
  const state = getDemoState();

  const done = <T,>(value: T): T => {
    commitDemoState();
    return value;
  };

  if (method === 'POST' && path === '/auth/login') {
    throw new Error('La demo no usa contraseñas. Elige un rol para explorar.');
  }

  if (method === 'GET' && path === '/mesas') {
    allow([...STAFF, 'COCINA']);
    return state.mesas.map((mesa) => ({ ...mesa }));
  }

  if (method === 'POST' && path === '/mesas') {
    allow(['ADMINISTRADOR']);
    state.seq.mesa += 1;
    const mesa = {
      idMesa: state.seq.mesa,
      numero: state.seq.mesa,
      nombre: String(body.nombre || `Mesa ${state.seq.mesa}`),
      capacidad: Number(body.capacidad || 4),
      estado: 'LIBRE',
      atendidoPorNombre: null,
    };
    state.mesas.push(mesa);
    return done(mesa);
  }

  const mesaEstado = path.match(/^\/mesas\/(\d+)\/estado$/);
  if (method === 'PATCH' && mesaEstado) {
    allow(STAFF);
    const mesa = mesaOrThrow(state, Number(mesaEstado[1]));
    const estado = String(body.estado || mesa.estado).toUpperCase();
    mesa.estado = estado;
    if (estado === 'LIBRE') {
      mesa.atendidoPorNombre = null;
      const pedido = activePedido(state, mesa.idMesa);
      if (pedido) pedido.estado = 'ANULADO';
    } else if (!mesa.atendidoPorNombre) {
      mesa.atendidoPorNombre = actor().nombre;
    }
    return done({ ...mesa });
  }

  const mesaDelete = path.match(/^\/mesas\/(\d+)$/);
  if (method === 'DELETE' && mesaDelete) {
    allow(['ADMINISTRADOR']);
    const idMesa = Number(mesaDelete[1]);
    const mesa = mesaOrThrow(state, idMesa);
    if (mesa.estado !== 'LIBRE') throw new Error('Solo se puede eliminar una mesa libre.');
    state.mesas = state.mesas.filter((item) => item.idMesa !== idMesa);
    return done({});
  }

  if (method === 'GET' && path === '/productos') {
    allow([...STAFF, 'COCINA']);
    return state.productos.map((producto) => ({
      idProducto: producto.idProducto,
      nombre: producto.nombre,
      precio: producto.precio,
      categoria: producto.categoria,
      disponible: producto.disponible,
      stockDisponible: producto.stockDisponible,
    }));
  }

  if (method === 'POST' && path === '/productos') {
    allow(['ADMINISTRADOR']);
    state.seq.producto += 1;
    const producto = {
      idProducto: state.seq.producto,
      nombre: String(body.nombre || 'Nuevo plato'),
      precio: money(Number(body.precio || 0)),
      categoria: String(body.categoria || defaultCategory(readBusinessConfig().categorias)),
      disponible: body.disponible !== false && body.activo !== false,
      stockDisponible: Number(body.stock_disponible ?? body.stockDisponible ?? 0),
    };
    state.productos.push(producto);
    return done(producto);
  }

  const productoId = path.match(/^\/productos\/(\d+)$/);
  if (productoId && (method === 'PUT' || method === 'PATCH')) {
    allow(['ADMINISTRADOR']);
    const producto = productoOrThrow(state, Number(productoId[1]));
    if (body.nombre !== undefined) producto.nombre = String(body.nombre);
    if (body.precio !== undefined) producto.precio = money(Number(body.precio));
    if (body.categoria !== undefined) producto.categoria = String(body.categoria);
    if (body.disponible !== undefined) producto.disponible = Boolean(body.disponible);
    if (body.activo !== undefined) producto.disponible = Boolean(body.activo);
    if (body.stock_disponible !== undefined) producto.stockDisponible = Number(body.stock_disponible);
    if (body.stockDisponible !== undefined) producto.stockDisponible = Number(body.stockDisponible);
    return done({ ...producto });
  }

  if (method === 'DELETE' && productoId) {
    allow(['ADMINISTRADOR']);
    const id = Number(productoId[1]);
    state.productos = state.productos.filter((item) => item.idProducto !== id);
    return done({});
  }

  if (method === 'GET' && path === '/insumos/alertas') {
    allow(STAFF);
    return state.insumos.filter((item) => item.stockActual <= item.stockMinimo).map(insumoDto);
  }

  if (method === 'GET' && path === '/insumos') {
    allow(STAFF);
    return state.insumos.map(insumoDto);
  }

  if (method === 'POST' && path === '/insumos') {
    allow(['ADMINISTRADOR']);
    state.seq.insumo += 1;
    const insumo = {
      idInsumo: state.seq.insumo,
      nombreInsumo: String(body.nombreInsumo || body.nombre || 'Insumo'),
      stockActual: Number(body.stockActual || 0),
      stockMinimo: Number(body.stockMinimo || 0),
      unidadMedida: String(body.unidadMedida || 'g'),
      costoUnitario: Number(body.costoUnitario || 0),
    };
    state.insumos.push(insumo);
    return done(insumoDto(insumo));
  }

  const insumoPut = path.match(/^\/insumos\/(\d+)$/);
  if (insumoPut && (method === 'PUT' || method === 'PATCH')) {
    allow(['ADMINISTRADOR']);
    const insumo = state.insumos.find((item) => item.idInsumo === Number(insumoPut[1]));
    if (!insumo) throw new Error('Insumo no encontrado.');
    if (body.nombreInsumo !== undefined || body.nombre !== undefined) {
      insumo.nombreInsumo = String(body.nombreInsumo || body.nombre);
    }
    if (body.stockActual !== undefined) insumo.stockActual = Number(body.stockActual);
    if (body.stockMinimo !== undefined) insumo.stockMinimo = Number(body.stockMinimo);
    if (body.unidadMedida !== undefined) insumo.unidadMedida = String(body.unidadMedida);
    if (body.costoUnitario !== undefined) insumo.costoUnitario = Number(body.costoUnitario);
    return done(insumoDto(insumo));
  }

  const recetasProducto = path.match(/^\/recetas\/producto\/(\d+)$/);
  if (method === 'GET' && recetasProducto) {
    allow(STAFF);
    const idProducto = Number(recetasProducto[1]);
    const producto = state.productos.find((item) => item.idProducto === idProducto);
    return state.recetas
      .filter((item) => item.idProducto === idProducto)
      .map((receta) => {
        const insumo = state.insumos.find((item) => item.idInsumo === receta.idInsumo);
        return {
          idReceta: receta.idReceta,
          idProducto: receta.idProducto,
          nombreProducto: producto?.nombre ?? '',
          idInsumo: receta.idInsumo,
          nombreInsumo: insumo?.nombreInsumo ?? '',
          unidadMedidaInsumo: insumo?.unidadMedida ?? '',
          cantidadRequerida: receta.cantidadRequerida,
        };
      });
  }

  if (method === 'POST' && path === '/recetas') {
    allow(['ADMINISTRADOR']);
    state.seq.receta += 1;
    const receta = {
      idReceta: state.seq.receta,
      idProducto: Number(body.idProducto),
      idInsumo: Number(body.idInsumo),
      cantidadRequerida: Number(body.cantidadRequerida),
    };
    state.recetas.push(receta);
    return done(receta);
  }

  const recetaDelete = path.match(/^\/recetas\/(\d+)$/);
  if (method === 'DELETE' && recetaDelete) {
    allow(['ADMINISTRADOR']);
    const idReceta = Number(recetaDelete[1]);
    state.recetas = state.recetas.filter((item) => item.idReceta !== idReceta);
    return done({});
  }

  const pedidoMesa = path.match(/^\/pedidos\/mesa\/(\d+)$/);
  if (method === 'GET' && pedidoMesa) {
    allow(STAFF);
    const pedido = activePedido(state, Number(pedidoMesa[1]));
    return pedido ? pedidoResponse(state, pedido) : null;
  }

  if (method === 'POST' && path === '/pedidos') {
    allow(STAFF);
    const idMesa = Number(body.idMesa);
    mesaOrThrow(state, idMesa);
    const items = Array.isArray(body.items) ? body.items as Array<Record<string, unknown>> : [];
    let pedido = activePedido(state, idMesa);
    if (!pedido) {
      state.seq.pedido += 1;
      pedido = {
        idPedido: state.seq.pedido,
        idMesa,
        idUsuario: actor().id,
        fechaHora: new Date().toISOString(),
        estado: 'ABIERTO',
        detalles: [],
      };
      state.pedidos.push(pedido);
    }
    const previousByProduct = new Map(pedido.detalles.map((detalle) => [detalle.idProducto, detalle]));
    const nextDetalles: DemoDetalle[] = [];
    for (const item of items) {
      const producto = productoOrThrow(state, Number(item.idProducto));
      const cantidad = Number(item.cantidad || 1);
      const notas = item.notasEspeciales ? String(item.notasEspeciales) : null;
      const previous = previousByProduct.get(producto.idProducto);
      if (previous) {
        nextDetalles.push({
          ...previous,
          cantidad,
          precioUnitario: producto.precio,
          notasEspeciales: notas,
        });
        previousByProduct.delete(producto.idProducto);
      } else {
        state.seq.detalle += 1;
        nextDetalles.push({
          idDetalle: state.seq.detalle,
          idProducto: producto.idProducto,
          cantidad,
          precioUnitario: producto.precio,
          notasEspeciales: notas,
          estadoCocina: 'PENDIENTE',
        });
      }
    }
    pedido.detalles = nextDetalles;
    const mesa = mesaOrThrow(state, idMesa);
    if (mesa.estado === 'LIBRE') {
      mesa.estado = 'OCUPADA';
      mesa.atendidoPorNombre = actor().nombre;
    }
    return done(pedidoResponse(state, pedido));
  }

  const enviar = path.match(/^\/pedidos\/(\d+)\/enviar-cocina$/);
  if (method === 'POST' && enviar) {
    allow(STAFF);
    const pedido = state.pedidos.find((item) => item.idPedido === Number(enviar[1]));
    if (!pedido) throw new Error('Pedido no encontrado.');
    pedido.estado = 'ENVIADO_COCINA';
    for (const detalle of pedido.detalles) {
      if (detalle.estadoCocina === 'LISTO' || detalle.estadoCocina === 'ENTREGADO') continue;
      if (!detalle.estadoCocina) detalle.estadoCocina = 'PENDIENTE';
    }
    const mesa = mesaOrThrow(state, pedido.idMesa);
    if (mesa.estado === 'LIBRE') mesa.estado = 'OCUPADA';
    return done(pedidoResponse(state, pedido));
  }

  if (method === 'GET' && path === '/cocina/comandas') {
    allow([...STAFF, 'COCINA']);
    const comandas = [];
    for (const pedido of state.pedidos) {
      if (pedido.estado !== 'ABIERTO' && pedido.estado !== 'ENVIADO_COCINA') continue;
      const mesa = state.mesas.find((item) => item.idMesa === pedido.idMesa);
      for (const detalle of pedido.detalles) {
        if (detalle.estadoCocina !== 'PENDIENTE' && detalle.estadoCocina !== 'EN_PREPARACION') continue;
        const producto = state.productos.find((item) => item.idProducto === detalle.idProducto);
        comandas.push({
          idDetalle: detalle.idDetalle,
          idPedido: pedido.idPedido,
          numeroMesa: mesa?.numero ?? pedido.idMesa,
          nombreMesa: mesa?.nombre ?? `Mesa ${pedido.idMesa}`,
          nombreProducto: producto?.nombre ?? 'Plato',
          cantidad: detalle.cantidad,
          notasEspeciales: detalle.notasEspeciales,
          estadoCocina: detalle.estadoCocina,
          fechaHoraPedido: pedido.fechaHora,
        });
      }
    }
    return comandas;
  }

  const cocinaEstado = path.match(/^\/cocina\/detalles\/(\d+)\/estado$/);
  if (method === 'PATCH' && cocinaEstado) {
    allow([...STAFF, 'COCINA']);
    const idDetalle = Number(cocinaEstado[1]);
    const estado = String(body.estado || '').toUpperCase();
    const permitidos = ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO'];
    if (!permitidos.includes(estado)) throw new Error('Estado de cocina no válido.');
    for (const pedido of state.pedidos) {
      const detalle = pedido.detalles.find((item) => item.idDetalle === idDetalle);
      if (detalle) {
        detalle.estadoCocina = estado as DemoDetalle['estadoCocina'];
        return done({});
      }
    }
    throw new Error('Comanda no encontrada.');
  }

  const cobrar = path.match(/^\/ventas\/pedidos\/(\d+)\/cobrar$/);
  if (method === 'POST' && cobrar) {
    allow(['ADMINISTRADOR', 'CAJERO']);
    if (!state.turno || state.turno.estado !== 'ABIERTO') {
      throw new Error('Abra un turno de caja antes de cobrar.');
    }
    const pedido = state.pedidos.find((item) => item.idPedido === Number(cobrar[1]));
    if (!pedido || !OPEN_PEDIDO.includes(pedido.estado)) throw new Error('No hay un pedido activo para cobrar.');
    if (pedido.detalles.length === 0) throw new Error('El pedido no tiene platos.');

    const tipo = String(body.tipoComprobante || 'TICKET').toUpperCase();
    const documento = body.documentoCliente ? String(body.documentoCliente) : null;
    const metodo = String(body.metodoPago || 'EFECTIVO').toUpperCase();
    if (tipo === 'FACTURA' && !/^\d{11}$/.test(documento || '')) {
      throw new Error('El RUC debe tener 11 dígitos.');
    }
    if (tipo === 'BOLETA' && documento && !/^\d{8}$/.test(documento)) {
      throw new Error('El DNI debe tener 8 dígitos.');
    }
    if (!['EFECTIVO', 'YAPE', 'PLIN', 'TARJETA'].includes(metodo)) {
      throw new Error('Método de pago no reconocido.');
    }

    const total = money(pedido.detalles.reduce((sum, item) => sum + item.precioUnitario * item.cantidad, 0));
    const recibido = metodo === 'EFECTIVO' ? money(Number(body.montoRecibido ?? total)) : total;
    if (metodo === 'EFECTIVO' && recibido < total) {
      throw new Error(`El monto recibido (S/ ${recibido.toFixed(2)}) no puede ser menor al total a pagar (S/ ${total.toFixed(2)})`);
    }

    const consumos = planConsumo(state, pedido.detalles);
    for (const consumo of consumos) {
      const insumo = state.insumos.find((item) => item.idInsumo === consumo.idInsumo);
      if (insumo) insumo.stockActual = money(insumo.stockActual - consumo.cantidad);
    }
    for (const detalle of pedido.detalles) {
      const producto = state.productos.find((item) => item.idProducto === detalle.idProducto);
      if (producto) {
        producto.stockDisponible = Math.max(0, Number(producto.stockDisponible || 0) - detalle.cantidad);
      }
    }

    const impuestos = splitIgv(total);
    state.seq.comprobante += 1;
    state.seq.linea += pedido.detalles.length;
    const lineas = pedido.detalles.map((detalle, index) => {
      const producto = state.productos.find((item) => item.idProducto === detalle.idProducto);
      return {
        id: state.seq.linea - pedido.detalles.length + index + 1,
        cantidad: detalle.cantidad,
        precio_unitario: detalle.precioUnitario,
        subtotal: money(detalle.precioUnitario * detalle.cantidad),
        notasEspeciales: detalle.notasEspeciales,
        productos: { nombre: producto?.nombre ?? 'Plato' },
      };
    });
    const comprobante = {
      idComprobante: state.seq.comprobante,
      idPedido: pedido.idPedido,
      idTurno: state.turno.idTurno,
      tipoComprobante: tipo,
      serieCorrelativo: nextSerie(state, tipo),
      documentoCliente: documento,
      montoTotal: total,
      igv: impuestos.igv,
      subtotal: impuestos.subtotal,
      metodoPago: metodo,
      montoRecibido: recibido,
      vuelto: metodo === 'EFECTIVO' ? money(recibido - total) : 0,
      estado: 'EMITIDO' as const,
      fechaEmision: new Date().toISOString(),
      idMesa: pedido.idMesa,
      lineas,
      consumos,
      xml: '',
    };
    comprobante.xml = buildDemoXml(comprobante);
    state.comprobantes.unshift(comprobante);
    pedido.estado = 'PAGADO';
    const mesa = mesaOrThrow(state, pedido.idMesa);
    mesa.estado = 'LIBRE';
    mesa.atendidoPorNombre = null;
    if (metodo === 'EFECTIVO') {
      state.turno.montoEsperado = money(state.turno.montoEsperado + total);
    }
    return done(comprobanteDto(state, comprobante));
  }

  const anular = path.match(/^\/ventas\/comprobantes\/(\d+)\/anular$/);
  if (method === 'POST' && anular) {
    allow(['ADMINISTRADOR']);
    const comprobante = state.comprobantes.find((item) => item.idComprobante === Number(anular[1]));
    if (!comprobante) throw new Error('Comprobante no encontrado.');
    if (comprobante.estado === 'ANULADO') throw new Error('El comprobante ya está anulado.');
    for (const consumo of comprobante.consumos) {
      const insumo = state.insumos.find((item) => item.idInsumo === consumo.idInsumo);
      if (insumo) insumo.stockActual = money(insumo.stockActual + consumo.cantidad);
    }
    for (const linea of comprobante.lineas) {
      const producto = state.productos.find((item) => item.nombre === linea.productos.nombre);
      if (producto) {
        producto.stockDisponible = Number(producto.stockDisponible || 0) + linea.cantidad;
      }
    }
    if (comprobante.metodoPago === 'EFECTIVO' && state.turno?.estado === 'ABIERTO') {
      state.turno.montoEsperado = money(Math.max(state.turno.montoApertura, state.turno.montoEsperado - comprobante.montoTotal));
    }
    comprobante.estado = 'ANULADO';
    comprobante.xml = buildDemoXml(comprobante);
    return done({});
  }

  if (method === 'GET' && path === '/ventas/comprobantes') {
    allow(STAFF);
    let list = state.comprobantes.slice();
    const tipo = params.get('tipo');
    const metodo = params.get('metodoPago');
    const estado = params.get('estado');
    const fecha = params.get('fecha');
    if (tipo) list = list.filter((item) => item.tipoComprobante === tipo.toUpperCase());
    if (metodo) list = list.filter((item) => item.metodoPago === metodo.toUpperCase());
    if (estado) list = list.filter((item) => item.estado === estado.toUpperCase());
    if (fecha) list = list.filter((item) => item.fechaEmision.startsWith(fecha));
    return list.map((item) => comprobanteDto(state, item));
  }

  if (method === 'GET' && path === '/turnos/activo') {
    allow([...STAFF]);
    if (!state.turno || state.turno.estado !== 'ABIERTO') return null;
    return { ...state.turno };
  }

  if (method === 'POST' && path === '/turnos/abrir') {
    allow(['ADMINISTRADOR', 'CAJERO']);
    if (state.turno?.estado === 'ABIERTO') throw new Error('Ya hay un turno de caja abierto.');
    state.seq.turno += 1;
    const monto = money(Number(body.montoApertura || 0));
    state.turno = {
      idTurno: state.seq.turno,
      idUsuario: actor().id,
      fechaApertura: new Date().toISOString(),
      montoApertura: monto,
      fechaCierre: null,
      montoEsperado: monto,
      montoContado: null,
      diferencia: null,
      estado: 'ABIERTO',
    };
    return done({ ...state.turno });
  }

  const cerrar = path.match(/^\/turnos\/(\d+)\/cerrar$/);
  if (method === 'POST' && cerrar) {
    allow(['ADMINISTRADOR', 'CAJERO']);
    if (!state.turno || state.turno.idTurno !== Number(cerrar[1]) || state.turno.estado !== 'ABIERTO') {
      throw new Error('No hay turno abierto para cerrar.');
    }
    const contado = money(Number(body.montoContado || 0));
    state.turno.montoContado = contado;
    state.turno.diferencia = money(contado - state.turno.montoEsperado);
    state.turno.fechaCierre = new Date().toISOString();
    state.turno.estado = 'CERRADO';
    const cerrado = { ...state.turno };
    return done(cerrado);
  }

  if (method === 'GET' && path === '/reportes/dashboard') {
    allow(STAFF);
    const hoy = state.comprobantes.filter((item) => isSameLocalDay(item.fechaEmision));
    const emitidos = hoy.filter((item) => item.estado === 'EMITIDO');
    const anulados = hoy.filter((item) => item.estado === 'ANULADO');
    const sum = (rows: typeof emitidos) => money(rows.reduce((total, item) => total + item.montoTotal, 0));
    return {
      totalVentasHoy: sum(emitidos),
      totalPedidosCobradosHoy: emitidos.length,
      totalEfectivoHoy: sum(emitidos.filter((item) => item.metodoPago === 'EFECTIVO')),
      totalYapePlinHoy: sum(emitidos.filter((item) => item.metodoPago === 'YAPE' || item.metodoPago === 'PLIN')),
      totalTarjetaHoy: sum(emitidos.filter((item) => item.metodoPago === 'TARJETA')),
      totalAnuladoHoy: sum(anulados),
      insumosCriticosCount: state.insumos.filter((item) => item.stockActual <= item.stockMinimo).length,
      topPlatosVendidos: [],
    };
  }

  if (method === 'GET' && path === '/usuarios') {
    allow(['ADMINISTRADOR']);
    return state.usuarios.map(usuarioDto);
  }

  if (method === 'POST' && path === '/usuarios') {
    allow(['ADMINISTRADOR']);
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) throw new Error('El correo es obligatorio.');
    if (state.usuarios.some((item) => item.email.toLowerCase() === email)) {
      throw new Error('Ya existe un colaborador con ese correo.');
    }
    const clave = String(body.clave || body.password || '').trim();
    if (clave.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres.');
    }
    state.seq.usuario += 1;
    const usuario = {
      idUsuario: state.seq.usuario,
      nombre: String(body.nombre || email.split('@')[0]),
      email,
      rol: String(body.rol || 'MOZO').toUpperCase(),
      activo: body.activo !== false,
      fechaCreacion: new Date().toISOString(),
    };
    state.usuarios.push(usuario);
    return done(usuarioDto(usuario));
  }

  const usuarioRol = path.match(/^\/usuarios\/(\d+)\/rol$/);
  if (method === 'PATCH' && usuarioRol) {
    allow(['ADMINISTRADOR']);
    const usuario = state.usuarios.find((item) => item.idUsuario === Number(usuarioRol[1]));
    if (!usuario) throw new Error('Colaborador no encontrado.');
    usuario.rol = String(body.rol || usuario.rol).toUpperCase();
    return done(usuarioDto(usuario));
  }

  const usuarioDelete = path.match(/^\/usuarios\/(\d+)$/);
  if (method === 'DELETE' && usuarioDelete) {
    allow(['ADMINISTRADOR']);
    const idUsuario = Number(usuarioDelete[1]);
    const session = readDemoUser();
    const usuario = state.usuarios.find((item) => item.idUsuario === idUsuario);
    if (usuario && session && usuario.email === session.email) {
      throw new Error('No puedes retirar al rol con el que estás explorando.');
    }
    state.usuarios = state.usuarios.filter((item) => item.idUsuario !== idUsuario);
    return done({});
  }

  throw new Error(`Operación no disponible en la demo (${method} ${path}).`);
}

export function handleDemoRequest(endpoint: string, options: RequestInit = {}): unknown {
  const snapshot = structuredClone(getDemoState());
  try {
    return dispatchDemo(endpoint, options);
  } catch (error) {
    replaceDemoState(snapshot);
    throw error;
  }
}

export function demoXmlFor(id: string | number): string {
  const comprobante = findDemoComprobante(id);
  if (!comprobante) throw new Error('Comprobante de demo no encontrado.');
  return comprobante.xml;
}

export function demoLineasFor(id: string | number) {
  return findDemoComprobante(id)?.lineas ?? [];
}

import { api } from './api';
import { isDemoMode } from '../demo/mode';
import { defaultCategory, readBusinessConfig } from '../config/business';
import type { Producto, Mesa, Perfil } from '../types/database';

export const db = {
  // ==========================================
  // PRODUCTOS
  // ==========================================
  async getProductos(): Promise<Producto[]> {
    return api.getProductos();
  },

  async getAllProductosAdmin(): Promise<Producto[]> {
    return api.getProductos();
  },

  async updateStock(id: string | number, nuevoStock: number): Promise<void> {
    console.log('Update stock virtual:', id, nuevoStock);
  },

  async updateProductoStock(id: string | number, nuevoStock: number): Promise<void> {
    if (isDemoMode()) {
      await api.updateProducto(Number(id), { stock_disponible: nuevoStock });
      return;
    }
    console.log('Update producto stock virtual:', id, nuevoStock);
  },

  async createProducto(producto: {
    nombre: string;
    precio: number;
    stock_disponible: number;
    categoria: string;
    activo: boolean;
  }): Promise<Producto> {
    return api.createProducto({
      nombre: producto.nombre,
      precio: producto.precio,
      categoria: producto.categoria,
      disponible: producto.activo,
    });
  },

  async saveProducto(producto: Partial<Producto> & { id?: string | number }): Promise<Producto> {
    if (producto.id) {
      return api.updateProducto(Number(producto.id), producto);
    }
    return api.createProducto({
      nombre: producto.nombre || 'Nuevo Plato',
      precio: producto.precio || 0,
      categoria: producto.categoria || defaultCategory(readBusinessConfig().categorias),
      disponible: producto.activo ?? true,
    });
  },

  async deleteProducto(id: string | number): Promise<void> {
    await api.deleteProducto(Number(id));
  },

  // ==========================================
  // MESAS
  // ==========================================
  async getMesas(): Promise<Mesa[]> {
    return api.getMesas();
  },

  async updateMesaEstado(id: number, estado: string, _mesero?: string | null): Promise<void> {
    await api.updateMesaEstado(id, estado.toUpperCase());
  },

  async ocuparMesa(id: number, _emailMesero?: string): Promise<void> {
    await api.updateMesaEstado(id, 'OCUPADA');
  },

  async liberarMesa(id: number): Promise<void> {
    await api.updateMesaEstado(id, 'LIBRE');
  },

  async createMesa(id: number, nombre: string): Promise<Mesa> {
    return api.createMesa(id, nombre);
  },

  async addMesa(nombre: string, capacidad: number = 4): Promise<Mesa> {
    return api.createMesa(nombre, undefined, capacidad);
  },

  async deleteMesa(id: number): Promise<void> {
    await api.deleteMesa(id);
  },

  // ==========================================
  // ÓRDENES & COBROS
  // ==========================================
  async crearOrden(ordenData: {
    total: number;
    tipo_comprobante: string;
    documento_cliente: string | null;
    mesa?: string | null;
    creado_por?: string | null;
  }, items: any[]): Promise<any> {
    const mesaId = ordenData.mesa ? parseInt(ordenData.mesa.replace(/\D/g, ''), 10) : 1;
    let pedido = await api.getPedidoDeMesa(mesaId);
    if (!pedido) {
      pedido = await api.guardarPedido(mesaId, items.map((it) => ({
        idProducto: Number(it.producto.id),
        cantidad: it.cantidad,
        notasEspeciales: it.notasEspeciales,
      })));
    }

    return api.procesarCobro(pedido.idPedido, {
      tipoComprobante: ordenData.tipo_comprobante.toUpperCase(),
      documentoCliente: ordenData.documento_cliente,
      metodoPago: 'EFECTIVO',
      montoRecibido: ordenData.total,
    });
  },

  async getOrdenes(): Promise<any[]> {
    const list = await api.getHistorialComprobantes();
    return list.map((c) => ({
      id: c.idComprobante.toString(),
      idPedido: c.idPedido,
      fecha_creacion: c.fechaEmision,
      total: Number(c.montoTotal),
      estado: c.estado.toLowerCase(),
      tipo_comprobante: c.tipoComprobante.toLowerCase(),
      documento_cliente: c.documentoCliente,
      metodo_pago: c.metodoPago,
      metodoPago: c.metodoPago,
      monto_recibido: Number(c.montoRecibido),
      montoRecibido: Number(c.montoRecibido),
      vuelto: Number(c.vuelto),
      mesa: c.nombreMesa || `Mesa ${c.numeroMesa}`,
      serie_correlativo: c.serieCorrelativo,
      serieCorrelativo: c.serieCorrelativo,
    }));
  },

  async anularOrden(idOrden: string | number): Promise<void> {
    await api.anularComprobante(Number(idOrden));
  },

  async getOrdenDetalles(idOrden: string | number): Promise<any[]> {
    return api.getOrdenDetalles(idOrden);
  },

  // ==========================================
  // USUARIOS / PERFILES
  // ==========================================
  async getPerfiles(): Promise<Perfil[]> {
    return api.getUsuarios();
  },

  async crearUsuarioAdmin(email: string, password?: string, rol: string = 'MOZO'): Promise<Perfil> {
    return api.createUsuario({
      nombre: email.split('@')[0],
      email,
      password,
      rol: rol.toUpperCase(),
    });
  },

  async cambiarRolUsuario(email: string, nuevoRol: string): Promise<void> {
    const usuarios = await api.getUsuarios();
    const target = usuarios.find((u) => u.email === email);
    if (target && target.idUsuario) {
      await api.updateRolUsuario(target.idUsuario, nuevoRol.toUpperCase());
    }
  },

  async cambiarRolAdmin(email: string, nuevoRol: string): Promise<void> {
    return this.cambiarRolUsuario(email, nuevoRol);
  },

  async eliminarUsuario(id: string | number): Promise<void> {
    await api.deleteUsuario(Number(id));
  },

  async eliminarUsuarioAdmin(email: string): Promise<void> {
    const usuarios = await api.getUsuarios();
    const target = usuarios.find((u) => u.email === email);
    if (target && target.idUsuario) {
      await api.deleteUsuario(target.idUsuario);
    }
  },

  subscribeToMesas(callback: (mesas: Mesa[]) => void) {
    const interval = setInterval(async () => {
      try {
        const mesas = await api.getMesas();
        callback(mesas);
      } catch (err) {
        console.error('Error polling mesas:', err);
      }
    }, 4000);

    return {
      unsubscribe: () => clearInterval(interval),
    };
  },
};

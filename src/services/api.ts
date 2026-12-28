import type {
  Producto,
  Mesa,
  Perfil,
  Insumo,
  Receta,
  TurnoCaja,
  DetalleCocina,
} from '../types/database';
import { isDemoMode } from '../demo/mode';
import { demoLineasFor, demoXmlFor, handleDemoRequest } from '../demo/handle';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
  }

  private getToken(): string | null {
    return localStorage.getItem('cevicheria_jwt') || localStorage.getItem('pos_token');
  }

  setAuth(token: string, usuario: Perfil): void {
    localStorage.setItem('cevicheria_jwt', token);
    localStorage.setItem('pos_token', token);
    localStorage.setItem('cevicheria_user', JSON.stringify(usuario));
    localStorage.setItem('pos_user', JSON.stringify(usuario));
  }

  clearAuth(): void {
    localStorage.removeItem('cevicheria_jwt');
    localStorage.removeItem('pos_token');
    localStorage.removeItem('cevicheria_user');
    localStorage.removeItem('pos_user');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // La demo responde en memoria. Este método no abre red, así que no hay SUNAT, correo ni pagos reales.
    if (isDemoMode()) {
      return handleDemoRequest(endpoint, options) as T;
    }

    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.clearAuth();
      window.dispatchEvent(new Event('auth:unauthorized'));
      window.dispatchEvent(new Event('auth_logout'));
      throw new Error('Sesión expirada o no autorizada. Por favor inicie sesión nuevamente.');
    }

    if (response.status === 403) {
      let msg = 'Acceso denegado: No cuenta con permisos para este recurso.';
      try {
        const errorData = await response.json();
        msg = errorData.detail || errorData.message || msg;
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    if (!response.ok) {
      let errorMessage = `HTTP Error ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.message || errorData.title || errorMessage;
      } catch {
        // ignore
      }
      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // ==========================================
  // AUTENTICACIÓN
  // ==========================================
  async login(email: string, clave: string): Promise<{ token: string; usuario: Perfil }> {
    const res = await this.request<{
      token: string;
      idUsuario: number;
      nombre: string;
      email: string;
      rol: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, clave }),
    });

    const perfil: Perfil = {
      id: res.idUsuario,
      idUsuario: res.idUsuario,
      nombre: res.nombre,
      email: res.email,
      rol: res.rol,
      activo: true,
    };

    this.setAuth(res.token, perfil);
    return { token: res.token, usuario: perfil };
  }

  // ==========================================
  // MESAS
  // ==========================================
  async getMesas(): Promise<Mesa[]> {
    const data = await this.request<any[]>('/mesas');
    return data.map((m) => ({
      id: m.idMesa,
      idMesa: m.idMesa,
      numero: m.numero,
      nombre: m.nombre,
      capacidad: m.capacidad,
      estado: m.estado,
      atendidoPor: m.atendidoPorNombre,
      atendido_por: m.atendidoPorNombre,
      atendidoPorNombre: m.atendidoPorNombre,
    }));
  }

  async updateMesaEstado(idMesa: number, estado: string, idUsuarioAtiende?: number): Promise<Mesa> {
    return this.request<Mesa>(`/mesas/${idMesa}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        estado, 
        idMozo: idUsuarioAtiende, 
        idUsuarioAtiende 
      }),
    });
  }

  async createMesa(nombreOrId: string | number, nombre?: string, capacidad: number = 4): Promise<Mesa> {
    const finalNombre = typeof nombreOrId === 'string' ? nombreOrId : (nombre || `Mesa ${nombreOrId}`);
    return this.request<Mesa>('/mesas', {
      method: 'POST',
      body: JSON.stringify({ nombre: finalNombre, capacidad }),
    });
  }

  async deleteMesa(idMesa: number): Promise<void> {
    await this.request(`/mesas/${idMesa}`, { method: 'DELETE' });
  }

  // ==========================================
  // PRODUCTOS
  // ==========================================
  async getProductos(): Promise<Producto[]> {
    const data = await this.request<any[]>('/productos');
    return data.map((p) => ({
      id: p.idProducto,
      nombre: p.nombre,
      precio: Number(p.precio),
      categoria: p.categoria,
      activo: p.disponible,
      disponible: p.disponible,
      stock_disponible: Number(p.stockDisponible ?? p.stock_disponible ?? 99),
    }));
  }

  async createProducto(producto: {
    nombre: string;
    precio: number;
    categoria: string;
    disponible: boolean;
  }): Promise<Producto> {
    return this.request<Producto>('/productos', {
      method: 'POST',
      body: JSON.stringify(producto),
    });
  }

  async updateProducto(
    idProducto: number,
    producto: Partial<Producto>
  ): Promise<Producto> {
    return this.request<Producto>(`/productos/${idProducto}`, {
      method: 'PUT',
      body: JSON.stringify(producto),
    });
  }

  async deleteProducto(idProducto: number): Promise<void> {
    await this.request(`/productos/${idProducto}`, { method: 'DELETE' });
  }

  // ==========================================
  // INSUMOS & ALERTAS
  // ==========================================
  async getInsumos(): Promise<Insumo[]> {
    const data = await this.request<any[]>('/insumos');
    return data.map(i => ({
      id: i.idInsumo,
      idInsumo: i.idInsumo,
      nombre: i.nombreInsumo,
      nombreInsumo: i.nombreInsumo,
      stockActual: Number(i.stockActual),
      stockMinimo: Number(i.stockMinimo),
      unidadMedida: i.unidadMedida,
      costoUnitario: Number(i.costoUnitario),
      esCritico: i.esCritico,
    }));
  }

  async getInsumosCriticos(): Promise<Insumo[]> {
    const data = await this.request<any[]>('/insumos/alertas');
    return data.map(i => ({
      id: i.idInsumo,
      idInsumo: i.idInsumo,
      nombre: i.nombreInsumo,
      nombreInsumo: i.nombreInsumo,
      stockActual: Number(i.stockActual),
      stockMinimo: Number(i.stockMinimo),
      unidadMedida: i.unidadMedida,
      costoUnitario: Number(i.costoUnitario),
      esCritico: true,
    }));
  }

  async guardarInsumo(insumo: Partial<Insumo>): Promise<Insumo> {
    const payload = {
      nombreInsumo: insumo.nombreInsumo || insumo.nombre,
      stockActual: insumo.stockActual,
      stockMinimo: insumo.stockMinimo,
      unidadMedida: insumo.unidadMedida,
      costoUnitario: insumo.costoUnitario,
    };
    if (insumo.id || insumo.idInsumo) {
      const id = insumo.id || insumo.idInsumo;
      return this.request<Insumo>(`/insumos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    }
    return this.request<Insumo>('/insumos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ==========================================
  // RECETAS
  // ==========================================
  async getRecetasByProducto(idProducto: number): Promise<Receta[]> {
    const data = await this.request<any[]>(`/recetas/producto/${idProducto}`);
    return data.map(r => ({
      id: r.idReceta,
      idReceta: r.idReceta,
      idProducto: r.idProducto,
      nombreProducto: r.nombreProducto,
      idInsumo: r.idInsumo,
      nombreInsumo: r.nombreInsumo,
      unidadMedidaInsumo: r.unidadMedidaInsumo,
      cantidadRequerida: Number(r.cantidadRequerida),
      insumo: {
        id: r.idInsumo,
        nombre: r.nombreInsumo,
        unidadMedida: r.unidadMedidaInsumo || 'kg',
        stockActual: 10,
        stockMinimo: 5,
        costoUnitario: 0,
      }
    }));
  }

  async guardarReceta(receta: {
    idProducto: number;
    idInsumo: number;
    cantidadRequerida: number;
  }): Promise<Receta> {
    return this.request<Receta>('/recetas', {
      method: 'POST',
      body: JSON.stringify(receta),
    });
  }

  async eliminarReceta(idReceta: number): Promise<void> {
    await this.request(`/recetas/${idReceta}`, { method: 'DELETE' });
  }

  // ==========================================
  // PEDIDOS & COCINA
  // ==========================================
  async getPedidoDeMesa(idMesa: number): Promise<any | null> {
    return this.request<any | null>(`/pedidos/mesa/${idMesa}`);
  }

  async guardarPedido(idMesa: number, items: Array<{ idProducto: number; cantidad: number; notasEspeciales?: string }>): Promise<any> {
    return this.request<any>('/pedidos', {
      method: 'POST',
      body: JSON.stringify({ idMesa, items }),
    });
  }

  async enviarACocina(idPedido: number): Promise<void> {
    await this.request(`/pedidos/${idPedido}/enviar-cocina`, { method: 'POST' });
  }

  async getComandasCocina(): Promise<DetalleCocina[]> {
    return this.request<DetalleCocina[]>('/cocina/comandas');
  }

  async cambiarEstadoCocina(
    idDetalle: number,
    estado: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO'
  ): Promise<void> {
    await this.request(`/cocina/detalles/${idDetalle}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    });
  }

  async actualizarEstadoCocina(
    idDetalle: number,
    estado: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO'
  ): Promise<void> {
    return this.cambiarEstadoCocina(idDetalle, estado);
  }

  // ==========================================
  // VENTAS, COBROS & UBL 2.1
  // ==========================================
  async procesarCobro(
    idPedido: number,
    datosCobro: {
      tipoComprobante: string;
      documentoCliente?: string | null;
      metodoPago: string;
      montoRecibido: number;
    }
  ): Promise<any> {
    return this.request<any>(`/ventas/pedidos/${idPedido}/cobrar`, {
      method: 'POST',
      body: JSON.stringify(datosCobro),
    });
  }

  async anularComprobante(idComprobante: number): Promise<void> {
    await this.request(`/ventas/comprobantes/${idComprobante}/anular`, { method: 'POST' });
  }

  async getHistorialComprobantes(params?: {
    fecha?: string;
    tipo?: string;
    metodoPago?: string;
    estado?: string;
  }): Promise<any[]> {
    const query = new URLSearchParams();
    if (params?.fecha) query.append('fecha', params.fecha);
    if (params?.tipo) query.append('tipo', params.tipo);
    if (params?.metodoPago) query.append('metodoPago', params.metodoPago);
    if (params?.estado) query.append('estado', params.estado);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<any[]>(`/ventas/comprobantes${qs}`);
  }

  async getOrdenDetalles(idComprobante: string | number): Promise<any[]> {
    if (!isDemoMode()) return [];
    return demoLineasFor(idComprobante);
  }

  async descargarXmlUbl(idComprobante: string | number, serieCorrelativo?: string): Promise<void> {
    if (isDemoMode()) {
      const xml = demoXmlFor(idComprobante);
      const blob = new Blob([xml], { type: 'application/xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${serieCorrelativo || 'comprobante-demo'}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return;
    }

    const token = this.getToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${this.baseUrl}/ventas/comprobantes/${idComprobante}/xml`, { headers });
    if (!res.ok) throw new Error('Error al descargar el XML UBL 2.1');

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${serieCorrelativo || 'comprobante'}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  // ==========================================
  // TURNOS DE CAJA (ARQUEO)
  // ==========================================
  async getTurnoActivo(): Promise<TurnoCaja | null> {
    return this.request<TurnoCaja | null>('/turnos/activo');
  }

  async getTurnoActual(): Promise<TurnoCaja | null> {
    return this.getTurnoActivo();
  }

  async abrirTurno(montoApertura: number): Promise<TurnoCaja> {
    return this.request<TurnoCaja>('/turnos/abrir', {
      method: 'POST',
      body: JSON.stringify({ montoApertura }),
    });
  }

  async cerrarTurno(montoContado: number, idTurno?: number): Promise<TurnoCaja> {
    let finalId = idTurno;
    if (!finalId) {
      const activo = await this.getTurnoActivo();
      if (!activo) throw new Error('No hay turno abierto para cerrar');
      finalId = activo.idTurno;
    }
    return this.request<TurnoCaja>(`/turnos/${finalId}/cerrar`, {
      method: 'POST',
      body: JSON.stringify({ montoContado }),
    });
  }

  // ==========================================
  // REPORTES & DASHBOARD
  // ==========================================
  async getDashboardMetricas(): Promise<any> {
    return this.request<any>('/reportes/dashboard');
  }

  // ==========================================
  // GESTIÓN DE USUARIOS
  // ==========================================
  async getUsuarios(): Promise<Perfil[]> {
    const data = await this.request<any[]>('/usuarios');
    return data.map((u) => ({
      id: u.idUsuario,
      idUsuario: u.idUsuario,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      activo: u.activo,
      fecha_creacion: u.fechaCreacion || u.fecha_creacion,
    }));
  }

  async createUsuario(usuario: { nombre: string; email: string; password?: string; clave?: string; rol: string; activo?: boolean }): Promise<Perfil> {
    const clave = (usuario.clave || usuario.password || '').trim();
    if (clave.length < 6) {
      throw new Error('La contraseña es obligatoria y debe tener al menos 6 caracteres.');
    }
    const payload = {
      nombre: usuario.nombre,
      email: usuario.email,
      clave,
      rol: usuario.rol,
      activo: usuario.activo ?? true,
    };
    const u = await this.request<any>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      id: u.idUsuario,
      idUsuario: u.idUsuario,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      activo: u.activo,
    };
  }

  async crearUsuario(usuario: { nombre: string; email: string; password?: string; clave?: string; rol: string; activo?: boolean }): Promise<Perfil> {
    return this.createUsuario(usuario);
  }

  async updateRolUsuario(idUsuario: number, rol: string): Promise<void> {
    await this.request(`/usuarios/${idUsuario}/rol`, {
      method: 'PATCH',
      body: JSON.stringify({ rol }),
    });
  }

  async deleteUsuario(idUsuario: number): Promise<void> {
    await this.request(`/usuarios/${idUsuario}`, { method: 'DELETE' });
  }
}

export const api = new ApiClient();

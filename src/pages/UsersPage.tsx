import React, { useEffect, useState, useCallback } from 'react';
import { db } from '../services/db';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';
import type { Perfil } from '../types/database';
import { UserPlus, X, CheckCircle, XCircle, ShieldAlert } from 'lucide-react';
import { isDemoMode } from '../demo/mode';

export const UsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { askConfirm } = useConfirm();
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Formulario de creación
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<'ADMINISTRADOR' | 'CAJERO' | 'MOZO'>('MOZO');
  const [submitting, setSubmitting] = useState(false);

  const fetchPerfiles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await db.getPerfiles();
      setPerfiles(data);
    } catch (err: any) {
      console.error(err);
      showToast('Error al cargar la lista de personal.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPerfiles();
  }, [fetchPerfiles]);

  const handleCrearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Por favor complete todos los campos.', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('La contraseña debe tener al menos 6 caracteres.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.crearUsuario({
        nombre: nombre.trim() || email.split('@')[0],
        email: email.trim(),
        clave: password,
        rol: rol,
        activo: true
      });
      showToast('Colaborador creado exitosamente con rol ' + rol, 'success');
      setShowAddModal(false);
      setNombre('');
      setEmail('');
      setPassword('');
      setRol('MOZO');
      fetchPerfiles();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Error al crear el usuario. Verifique si el correo ya existe.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCambiarRol = async (userEmail: string, nuevoRol: 'ADMINISTRADOR' | 'CAJERO' | 'MOZO') => {
    if (userEmail === currentUser?.email) {
      showToast('No puedes cambiar tu propio rol en sesión activa.', 'error');
      return;
    }
    if (userEmail === 'admin@elpuerto.com') {
      showToast('No se puede alterar el rol del administrador principal.', 'error');
      return;
    }

    try {
      await db.cambiarRolAdmin(userEmail, nuevoRol as any);
      showToast(`Rol actualizado a ${nuevoRol}.`, 'success');
      fetchPerfiles();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Error al cambiar el rol.', 'error');
    }
  };

  const handleEliminarUsuario = (userEmail: string) => {
    if (userEmail === currentUser?.email) {
      showToast('No puedes desactivar tu propia cuenta.', 'error');
      return;
    }
    if (userEmail === 'admin@elpuerto.com') {
      showToast('No se puede desactivar al administrador del sistema.', 'error');
      return;
    }

    askConfirm({
      title: 'Desactivar Colaborador',
      message: `¿Está seguro de que desea revocar el acceso a "${userEmail}"?`,
      confirmText: 'Desactivar',
      onConfirm: async () => {
        try {
          await db.eliminarUsuarioAdmin(userEmail);
          showToast(`El colaborador fue dado de baja exitosamente.`, 'success');
          fetchPerfiles();
        } catch (err: any) {
          console.error(err);
          showToast(err.message || 'Error al desactivar el usuario.', 'error');
        }
      }
    });
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto h-full overflow-y-auto">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 border border-slate-200 rounded-lg shadow-2xs">
        <div>
          <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-widest block">Seguridad y Roles (RBAC)</span>
          <h2 className="text-xl font-black text-slate-800 leading-none mt-1">Gestión de Personal</h2>
          <p className="text-xs text-slate-500 mt-1">
            Administración de accesos para Administradores, Cajeros y Mozos.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="min-h-11 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
        >
          <UserPlus className="h-4 w-4" /> Nuevo Colaborador
        </button>
      </div>

      {/* Lista de Usuarios */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-slate-400 text-xs">Cargando nómina de colaboradores...</div>
        ) : perfiles.map((p) => {
          const rolUpper = (p.rol || '').toUpperCase();
          const isCurrent = p.email === currentUser?.email;
          const isMasterAdmin = p.email === 'admin@elpuerto.com';
          return (
            <div key={p.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
              <div>
                <div className="font-bold text-slate-800">{p.nombre || p.email.split('@')[0]}</div>
                <div className="text-[11px] text-slate-500 font-mono break-all">{p.email}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isMasterAdmin ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-2xs font-extrabold bg-amber-100 text-amber-800">
                    <ShieldAlert className="h-3.5 w-3.5" /> ADMINISTRADOR
                  </span>
                ) : (
                  <select
                    value={rolUpper}
                    disabled={isCurrent}
                    onChange={(e) => handleCambiarRol(p.email, e.target.value as any)}
                    className="min-h-10 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-md px-2 py-1"
                  >
                    <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                    <option value="CAJERO">CAJERO</option>
                    <option value="MOZO">MOZO</option>
                    {isDemoMode() && <option value="COCINA">COCINA</option>}
                  </select>
                )}
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                  p.activo !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {p.activo !== false ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </div>
              {!isMasterAdmin && !isCurrent && (
                <button
                  onClick={() => handleEliminarUsuario(p.email)}
                  className="min-h-10 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded text-xs font-bold"
                >
                  Desactivar
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="hidden md:block bg-white border border-slate-200 rounded-lg overflow-x-auto shadow-2xs">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-bold text-slate-600">Colaborador / Correo</th>
              <th className="py-3 px-4 font-bold text-slate-600">Rol Asignado</th>
              <th className="py-3 px-4 font-bold text-slate-600">Estado</th>
              <th className="py-3 px-4 font-bold text-slate-600">Fecha de Alta</th>
              <th className="py-3 px-4 text-right font-bold text-slate-600">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">Cargando nómina de colaboradores...</td>
              </tr>
            ) : perfiles.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">No se encontraron usuarios registrados.</td>
              </tr>
            ) : (
              perfiles.map((p) => {
                const rolUpper = (p.rol || '').toUpperCase();
                const isCurrent = p.email === currentUser?.email;
                const isMasterAdmin = p.email === 'admin@elpuerto.com';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 flex items-center gap-2">
                        {p.nombre || p.email.split('@')[0]}
                        {isCurrent && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-normal">Tú</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{p.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {isMasterAdmin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-2xs font-extrabold bg-amber-100 text-amber-800">
                          <ShieldAlert className="h-3.5 w-3.5" /> ADMINISTRADOR
                        </span>
                      ) : (
                        <select
                          value={rolUpper}
                          disabled={isCurrent}
                          onChange={(e) => handleCambiarRol(p.email, e.target.value as any)}
                          className="min-h-10 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-md px-2 py-1 cursor-pointer disabled:opacity-50"
                        >
                          <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                          <option value="CAJERO">CAJERO</option>
                          <option value="MOZO">MOZO</option>
                          {isDemoMode() && <option value="COCINA">COCINA</option>}
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.activo !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {p.activo !== false ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {p.activo !== false ? 'ACTIVO' : 'INACTIVO'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {p.fecha_creacion ? new Date(p.fecha_creacion).toLocaleDateString('es-PE') : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!isMasterAdmin && !isCurrent && (
                        <button
                          onClick={() => handleEliminarUsuario(p.email)}
                          className="min-h-10 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded text-xs font-bold cursor-pointer"
                        >
                          Desactivar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Nuevo Colaborador */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Nuevo Colaborador</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCrearUsuario} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  placeholder="Juan Pérez"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  placeholder="ejemplo@elpuerto.com"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Contraseña de Acceso</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-medium"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Rol de Acceso (RBAC)</label>
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-bold text-slate-800"
                >
                  <option value="MOZO">MOZO (Toma de pedidos y visualización de mesas)</option>
                  <option value="CAJERO">CAJERO (Cobros, arqueos de caja y emisión UBL)</option>
                  <option value="ADMINISTRADOR">ADMINISTRADOR (Acceso total, usuarios, inventario)</option>
                  {isDemoMode() && <option value="COCINA">COCINA (Monitor de comandas)</option>}
                </select>
              </div>
              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-md font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold"
                >
                  {submitting ? 'Creando...' : 'Crear Colaborador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

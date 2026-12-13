export type DemoRole = 'ADMINISTRADOR' | 'CAJERO' | 'MOZO' | 'COCINA';

export interface DemoPersona {
  rol: DemoRole;
  id: number;
  nombre: string;
  email: string;
  titulo: string;
  corto: string;
  resumen: string;
  alcance: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    rol: 'ADMINISTRADOR',
    id: 1,
    nombre: 'Cristhian Mantilla',
    email: 'admin@elpuerto.com',
    titulo: 'Administrador',
    corto: 'Admin',
    resumen: 'Salón, inventario, personal y anulación de comprobantes.',
    alcance: 'Ve todas las pantallas y puede corregir la operación.',
  },
  {
    rol: 'CAJERO',
    id: 2,
    nombre: 'David Anton',
    email: 'cajero@elpuerto.com',
    titulo: 'Cajero',
    corto: 'Cajero',
    resumen: 'Turno de caja, cobros simulados y consulta de stock.',
    alcance: 'Cobra mesas y arquea la caja. No administra personal.',
  },
  {
    rol: 'MOZO',
    id: 3,
    nombre: 'Christian Porras',
    email: 'mozo@elpuerto.com',
    titulo: 'Mesero',
    corto: 'Mesero',
    resumen: 'Mesas, comandas y envío a cocina.',
    alcance: 'Toma pedidos. El cobro lo hace caja.',
  },
  {
    rol: 'COCINA',
    id: 4,
    nombre: 'Rosa Quispe',
    email: 'cocina@elpuerto.com',
    titulo: 'Cocina',
    corto: 'Cocina',
    resumen: 'Monitor de comandas en vivo.',
    alcance: 'Prepara y marca platos. Sin caja ni personal.',
  },
];

export function personaByRole(rol: string): DemoPersona {
  const key = rol.toUpperCase();
  return DEMO_PERSONAS.find((persona) => persona.rol === key) ?? DEMO_PERSONAS[2];
}

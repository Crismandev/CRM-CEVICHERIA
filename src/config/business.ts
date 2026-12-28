export interface BusinessConfig {
  nombre: string;
  subtitulo: string;
  direccion: string;
  telefono: string;
  ruc: string;
  razonSocial: string;
  categorias: string[];
}

export const DEFAULT_BUSINESS: BusinessConfig = {
  nombre: 'Restaurante Demo',
  subtitulo: 'POS e Inventario',
  direccion: 'Av. Principal 123, Lima',
  telefono: '(01) 000-0000',
  ruc: '20000000001',
  razonSocial: 'RESTAURANTE DEMO S.A.C.',
  categorias: ['Entradas', 'Platos de Fondo', 'Parrillas', 'Ceviches', 'Bebidas', 'Postres', 'Otros'],
};

const STORAGE_KEY = 'pos_business_config';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readBusinessConfig(): BusinessConfig {
  const raw = storage()?.getItem(STORAGE_KEY);
  if (!raw) return { ...DEFAULT_BUSINESS, categorias: [...DEFAULT_BUSINESS.categorias] };
  try {
    const parsed = JSON.parse(raw) as Partial<BusinessConfig>;
    return {
      nombre: String(parsed.nombre || DEFAULT_BUSINESS.nombre).trim() || DEFAULT_BUSINESS.nombre,
      subtitulo: String(parsed.subtitulo || DEFAULT_BUSINESS.subtitulo).trim() || DEFAULT_BUSINESS.subtitulo,
      direccion: String(parsed.direccion || DEFAULT_BUSINESS.direccion).trim() || DEFAULT_BUSINESS.direccion,
      telefono: String(parsed.telefono || DEFAULT_BUSINESS.telefono).trim() || DEFAULT_BUSINESS.telefono,
      ruc: String(parsed.ruc || DEFAULT_BUSINESS.ruc).trim() || DEFAULT_BUSINESS.ruc,
      razonSocial: String(parsed.razonSocial || DEFAULT_BUSINESS.razonSocial).trim() || DEFAULT_BUSINESS.razonSocial,
      categorias: Array.isArray(parsed.categorias) && parsed.categorias.length > 0
        ? parsed.categorias.map((item) => String(item).trim()).filter(Boolean)
        : [...DEFAULT_BUSINESS.categorias],
    };
  } catch {
    return { ...DEFAULT_BUSINESS, categorias: [...DEFAULT_BUSINESS.categorias] };
  }
}

export function writeBusinessConfig(config: BusinessConfig): void {
  storage()?.setItem(STORAGE_KEY, JSON.stringify(config));
  window.dispatchEvent(new Event('business-config-changed'));
}

export function defaultCategory(existing: string[] = []): string {
  return existing.find((item) => item && item !== 'Todos') || DEFAULT_BUSINESS.categorias[0];
}

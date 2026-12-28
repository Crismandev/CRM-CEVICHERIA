export function formatKitchenStatus(estado?: string | null): string {
  switch ((estado || '').toUpperCase()) {
    case 'PENDIENTE':
      return 'Pendiente';
    case 'EN_PREPARACION':
      return 'En preparación';
    case 'LISTO':
      return 'Listo';
    case 'ENTREGADO':
      return 'Entregado';
    default:
      return estado ? estado.replaceAll('_', ' ').toLowerCase() : 'Pendiente';
  }
}

export function formatUnitCost(value: number | null | undefined): string {
  const amount = Number(value || 0);
  if (!Number.isFinite(amount)) return 'S/ 0.00';
  if (amount > 0 && amount < 0.01) {
    return `S/ ${amount.toFixed(4)}`;
  }
  return `S/ ${amount.toFixed(2)}`;
}


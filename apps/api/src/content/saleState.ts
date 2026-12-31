export type SaleState = 'coming_soon' | 'presale' | 'on_sale' | 'sold_out' | 'cancelled' | 'past';

export interface SaleStateInput {
  status: 'draft' | 'published' | 'cancelled';
  startsAt: Date;
  presaleAt: Date | null;
  generalSaleAt: Date | null;
  available: number;
}

export function calculateSaleState(show: SaleStateInput, now: Date): SaleState {
  if (show.status === 'cancelled') {
    return 'cancelled';
  }
  if (show.startsAt.getTime() <= now.getTime()) {
    return 'past';
  }
  if (show.available <= 0) {
    return 'sold_out';
  }
  if (
    show.presaleAt !== null &&
    now.getTime() >= show.presaleAt.getTime() &&
    (show.generalSaleAt === null || now.getTime() < show.generalSaleAt.getTime())
  ) {
    return 'presale';
  }
  if (show.generalSaleAt === null || now.getTime() < show.generalSaleAt.getTime()) {
    return 'coming_soon';
  }
  return 'on_sale';
}

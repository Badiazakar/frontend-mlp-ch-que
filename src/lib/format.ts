import type { ChequeStatus } from "../types";

export const STATUS_LABELS: Record<ChequeStatus, string> = {
  EN_COURS: "En cours",
  PAYE: "Payé",
  IMPAYE: "Impayé",
  TRANSMIS: "Transmis",
};

const currencyFormatter = new Intl.NumberFormat("fr-MA", {
  style: "currency",
  currency: "MAD",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatAmount(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

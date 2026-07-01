import type { ChequeStatus } from "../types";
import { STATUS_LABELS } from "../lib/format";

const STYLES: Record<ChequeStatus, string> = {
  EN_COURS: "bg-accent-50 text-accent-700 border-accent-200",
  PAYE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  IMPAYE: "bg-red-50 text-red-700 border-red-200",
  TRANSMIS: "bg-violet-50 text-violet-700 border-violet-200",
};

export function StatusBadge({ status }: { status: ChequeStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

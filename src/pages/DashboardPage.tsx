import { useEffect, useState } from "react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { formatAmount, formatDate } from "../lib/format";
import type { Bank, Client, Cheque, ChequeStatus, DashboardAlerts, DashboardKpis } from "../types";

const STATUS_ORDER: ChequeStatus[] = ["EN_COURS", "PAYE", "IMPAYE", "TRANSMIS"];

export function DashboardPage() {
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [alerts, setAlerts] = useState<DashboardAlerts | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);

  useEffect(() => {
    api.dashboard.kpis().then(setKpis);
    api.dashboard.alerts().then(setAlerts);
    api.clients.list().then(setClients);
    api.banks.list().then(setBanks);
  }, []);

  const clientName = (id: string) => clients.find((c) => c.id === id)?.company ?? "—";
  const bankName = (id: string) => banks.find((b) => b.id === id)?.name ?? "—";

  return (
    <div>
      <PageHeader title="Tableau de bord" description="Vue d'ensemble de l'activité des chèques." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Chèques en cours" value={kpis ? String(kpis.totalInProgress) : "—"} />
        <KpiCard label="Montant en cours" value={kpis ? formatAmount(kpis.totalAmountInProgress) : "—"} mono />
        <KpiCard label="Taux d'impayés" value={kpis ? `${Math.round(kpis.unpaidRate * 100)}%` : "—"} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="rounded-lg border border-ink-200 bg-white p-5">
          <h2 className="text-[14px] font-semibold text-ink-900">Répartition des statuts</h2>
          <div className="mt-4 space-y-3">
            {STATUS_ORDER.map((status) => {
              const count = kpis?.statusBreakdown[status] ?? 0;
              const total = kpis ? Object.values(kpis.statusBreakdown).reduce((a, b) => a + b, 0) : 0;
              const pct = total ? Math.round((count / total) * 100) : 0;
              return (
                <div key={status}>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <StatusBadge status={status} />
                    <span className="font-mono text-ink-500">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <div className="h-full rounded-full bg-accent-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-ink-200 bg-white p-5">
          <h2 className="text-[14px] font-semibold text-ink-900">Alertes</h2>
          <div className="mt-4 space-y-4">
            <AlertGroup title="En retard" tone="red" cheques={alerts?.overdue ?? []} clientName={clientName} bankName={bankName} />
            <AlertGroup title="Échéance sous 48h" tone="amber" cheques={alerts?.dueSoon ?? []} clientName={clientName} bankName={bankName} />
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border border-ink-200 bg-white p-5">
      <p className="text-[12px] uppercase tracking-wide text-ink-500">{label}</p>
      <p className={`mt-2 text-2xl font-semibold text-ink-950 ${mono ? "font-mono tabular" : ""}`}>{value}</p>
    </div>
  );
}

function AlertGroup({
  title,
  tone,
  cheques,
  clientName,
  bankName,
}: {
  title: string;
  tone: "red" | "amber";
  cheques: Cheque[];
  clientName: (id: string) => string;
  bankName: (id: string) => string;
}) {
  const dot = tone === "red" ? "bg-red-500" : "bg-amber-500";
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        <p className="text-[13px] font-medium text-ink-700">{title}</p>
        <span className="text-[12px] text-ink-400">({cheques.length})</span>
      </div>
      {cheques.length === 0 ? (
        <p className="pl-3.5 text-[13px] text-ink-400">Aucun chèque concerné.</p>
      ) : (
        <ul className="space-y-2 pl-3.5">
          {cheques.map((c) => (
            <li key={c.id} className="flex items-center justify-between text-[13px]">
              <span className="text-ink-700">
                N° {c.number} — {clientName(c.clientId)} · {bankName(c.bankId)}
              </span>
              <span className="font-mono tabular text-ink-500">{formatDate(c.dueDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

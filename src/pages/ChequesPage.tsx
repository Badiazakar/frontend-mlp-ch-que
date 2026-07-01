import { useEffect, useState } from "react";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import { ChequeFormModal } from "../components/ChequeFormModal";
import { ChequeStatusModal } from "../components/ChequeStatusModal";
import { AttachmentsModal } from "../components/AttachmentsModal";
import { ChequeReceiptModal } from "../components/ChequeReceiptModal";
import { ConfirmDeleteButton } from "../components/ConfirmDeleteButton";
import { formatAmount, formatDate } from "../lib/format";
import { exportChequesToExcel, exportChequesToPdf } from "../lib/export";
import type { Bank, Client, Cheque, ChequeStatus } from "../types";

const FILTERS: { label: string; value: ChequeStatus | "TOUS" }[] = [
  { label: "Tous", value: "TOUS" },
  { label: "En cours", value: "EN_COURS" },
  { label: "Payé", value: "PAYE" },
  { label: "Impayé", value: "IMPAYE" },
  { label: "Transmis", value: "TRANSMIS" },
];

type Modal =
  | { kind: "create" }
  | { kind: "edit"; cheque: Cheque }
  | { kind: "status"; cheque: Cheque }
  | { kind: "attachments"; cheque: Cheque }
  | { kind: "receipt"; cheque: Cheque }
  | null;

export function ChequesPage() {
  const [cheques, setCheques] = useState<Cheque[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [filter, setFilter] = useState<ChequeStatus | "TOUS">("TOUS");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Modal>(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    Promise.all([api.cheques.list(), api.clients.list(), api.banks.list()]).then(
      ([cheques, clients, banks]) => {
        setCheques(cheques);
        setClients(clients);
        setBanks(banks);
        setLoading(false);
      },
    );
  }, []);

  const clientName = (id: string) => clients.find((c) => c.id === id)?.company ?? "—";
  const bankName = (id: string) => banks.find((b) => b.id === id)?.name ?? "—";
  const visible = filter === "TOUS" ? cheques : cheques.filter((c) => c.status === filter);

  function replaceCheque(cheque: Cheque) {
    setCheques((prev) => {
      const exists = prev.some((c) => c.id === cheque.id);
      return exists ? prev.map((c) => (c.id === cheque.id ? cheque : c)) : [cheque, ...prev];
    });
  }

  function upsert(cheque: Cheque) {
    replaceCheque(cheque);
    setModal(null);
  }

  async function handleDelete(id: string) {
    await api.cheques.remove(id);
    setCheques((prev) => prev.filter((c) => c.id !== id));
  }

  async function handleExportExcel() {
    setExportingExcel(true);
    try {
      await exportChequesToExcel(visible, clientName, bankName);
    } finally {
      setExportingExcel(false);
    }
  }

  async function handleExportPdf() {
    setExportingPdf(true);
    try {
      await exportChequesToPdf(visible, clientName, bankName);
    } finally {
      setExportingPdf(false);
    }
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between border-b border-ink-200 pb-5">
        <div>
          <h1 className="text-[22px] font-semibold text-ink-950">Chèques</h1>
          <p className="mt-1 text-[14px] text-ink-500">Cycle de vie complet des chèques et effets de commerce.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPdf}
            disabled={visible.length === 0 || exportingPdf}
            className="rounded-md border border-ink-200 bg-white px-3.5 py-2 text-[14px] font-medium text-ink-700 transition-colors hover:border-accent-300 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exportingPdf ? "Export…" : "Export PDF"}
          </button>
          <button
            onClick={handleExportExcel}
            disabled={visible.length === 0 || exportingExcel}
            className="rounded-md border border-ink-200 bg-white px-3.5 py-2 text-[14px] font-medium text-ink-700 transition-colors hover:border-accent-300 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exportingExcel ? "Export…" : "Export Excel"}
          </button>
          <button
            onClick={() => setModal({ kind: "create" })}
            className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700"
          >
            Nouveau chèque
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
              filter === f.value ? "bg-ink-900 text-white" : "bg-white text-ink-600 border border-ink-200 hover:border-ink-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-ink-200 bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50 text-[12px] uppercase tracking-wide text-ink-500">
              <th className="px-4 py-3 font-medium">N° chèque</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Banque</th>
              <th className="px-4 py-3 font-medium">Échéance</th>
              <th className="px-4 py-3 text-right font-medium">Montant</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-400">
                  Chargement…
                </td>
              </tr>
            )}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-400">
                  Aucun chèque pour ce filtre.
                </td>
              </tr>
            )}
            {visible.map((c) => (
              <tr key={c.id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                <td className="px-4 py-3 font-mono tabular text-ink-800">{c.number}</td>
                <td className="px-4 py-3 text-ink-700">{clientName(c.clientId)}</td>
                <td className="px-4 py-3 text-ink-700">{bankName(c.bankId)}</td>
                <td className="px-4 py-3 font-mono tabular text-ink-600">{formatDate(c.dueDate)}</td>
                <td className="px-4 py-3 text-right font-mono tabular text-ink-800">{formatAmount(c.amount)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setModal({ kind: "status", cheque: c })} className="text-left">
                    <StatusBadge status={c.status} />
                  </button>
                  {c.status === "IMPAYE" && c.unpaidReason && (
                    <span className="ml-2 text-[12px] text-ink-400">{c.unpaidReason}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setModal({ kind: "receipt", cheque: c })}
                      className="text-[13px] font-medium text-ink-500 hover:text-accent-700"
                    >
                      Fiche
                    </button>
                    <button
                      onClick={() => setModal({ kind: "attachments", cheque: c })}
                      className="text-[13px] font-medium text-ink-500 hover:text-accent-700"
                    >
                      Pièces {c.attachments.length > 0 && `(${c.attachments.length})`}
                    </button>
                    <button
                      onClick={() => setModal({ kind: "edit", cheque: c })}
                      className="text-[13px] font-medium text-ink-500 hover:text-accent-700"
                    >
                      Modifier
                    </button>
                    <ConfirmDeleteButton onConfirm={() => handleDelete(c.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal?.kind === "create" && (
        <ChequeFormModal clients={clients} banks={banks} onClose={() => setModal(null)} onSaved={upsert} />
      )}
      {modal?.kind === "edit" && (
        <ChequeFormModal
          cheque={modal.cheque}
          clients={clients}
          banks={banks}
          onClose={() => setModal(null)}
          onSaved={upsert}
        />
      )}
      {modal?.kind === "status" && (
        <ChequeStatusModal cheque={modal.cheque} onClose={() => setModal(null)} onSaved={upsert} />
      )}
      {modal?.kind === "attachments" && (
        <AttachmentsModal cheque={modal.cheque} onClose={() => setModal(null)} onUpdated={replaceCheque} />
      )}
      {modal?.kind === "receipt" && (
        <ChequeReceiptModal
          cheque={modal.cheque}
          client={clients.find((c) => c.id === modal.cheque.clientId)}
          bank={banks.find((b) => b.id === modal.cheque.bankId)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

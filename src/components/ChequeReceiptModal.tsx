import type { Bank, Client, Cheque } from "../types";
import { Modal } from "./Modal";
import { StatusBadge } from "./StatusBadge";
import { formatAmount, formatDate } from "../lib/format";

export function ChequeReceiptModal({
  cheque,
  client,
  bank,
  onClose,
}: {
  cheque: Cheque;
  client?: Client;
  bank?: Bank;
  onClose: () => void;
}) {
  return (
    <Modal title={`Fiche chèque N° ${cheque.number}`} onClose={onClose}>
      <div className="print-area">
        <div className="flex items-start justify-between border-b border-ink-200 pb-4">
          <div>
            <p className="font-mono text-[12px] tracking-wide text-ink-400">MLP · CHÈQUE</p>
            <h3 className="mt-1 text-lg font-semibold text-ink-950">Fiche chèque N° {cheque.number}</h3>
          </div>
          <StatusBadge status={cheque.status} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px]">
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Montant</dt>
            <dd className="mt-0.5 font-mono tabular text-[15px] font-medium text-ink-900">
              {formatAmount(cheque.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Échéance</dt>
            <dd className="mt-0.5 font-mono tabular text-ink-800">{formatDate(cheque.dueDate)}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Date d'émission</dt>
            <dd className="mt-0.5 font-mono tabular text-ink-800">{formatDate(cheque.issueDate)}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Dernière mise à jour</dt>
            <dd className="mt-0.5 font-mono tabular text-ink-800">{formatDate(cheque.updatedAt)}</dd>
          </div>

          <div className="col-span-2 border-t border-ink-100 pt-4">
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Client</dt>
            <dd className="mt-0.5 text-ink-900">
              <p className="font-medium">{client?.company ?? "—"}</p>
              {client && (
                <p className="text-ink-500">
                  {client.name}
                  {client.email ? ` · ${client.email}` : ""}
                  {client.phone ? ` · ${client.phone}` : ""}
                </p>
              )}
            </dd>
          </div>

          <div className="col-span-2">
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Banque</dt>
            <dd className="mt-0.5 text-ink-900">
              <p className="font-medium">{bank?.name ?? "—"}</p>
              {bank && (
                <p className="text-ink-500">
                  {bank.city}
                  {bank.swift ? ` · ${bank.swift}` : ""}
                </p>
              )}
            </dd>
          </div>

          {cheque.status === "IMPAYE" && cheque.unpaidReason && (
            <div className="col-span-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5">
              <dt className="text-[11px] uppercase tracking-wide text-red-500">Motif de l'impayé</dt>
              <dd className="mt-0.5 text-red-700">{cheque.unpaidReason}</dd>
            </div>
          )}

          <div className="col-span-2 border-t border-ink-100 pt-4">
            <dt className="text-[11px] uppercase tracking-wide text-ink-400">Pièces jointes</dt>
            <dd className="mt-1">
              {cheque.attachments.length === 0 ? (
                <p className="text-ink-400">Aucune pièce jointe.</p>
              ) : (
                <ul className="space-y-1">
                  {cheque.attachments.map((a) => (
                    <li key={a.id} className="text-ink-700">
                      {a.filename}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
        </dl>

        <p className="mt-6 text-[11px] text-ink-400">
          Document généré le {formatDate(new Date().toISOString())} — MLP-Chèque.
        </p>
      </div>

      <div className="mt-6 flex justify-end gap-2 border-t border-ink-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-3.5 py-2 text-[14px] font-medium text-ink-600 transition-colors hover:bg-ink-50"
        >
          Fermer
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700"
        >
          Imprimer
        </button>
      </div>
    </Modal>
  );
}

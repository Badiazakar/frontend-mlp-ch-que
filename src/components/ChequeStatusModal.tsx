import { useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { Cheque, ChequeStatus } from "../types";
import { Modal } from "./Modal";
import { StatusBadge } from "./StatusBadge";
import { labelClass } from "./formStyles";

const STATUSES: ChequeStatus[] = ["EN_COURS", "PAYE", "IMPAYE", "TRANSMIS"];

export function ChequeStatusModal({
  cheque,
  onClose,
  onSaved,
}: {
  cheque: Cheque;
  onClose: () => void;
  onSaved: (cheque: Cheque) => void;
}) {
  const [status, setStatus] = useState<ChequeStatus>(cheque.status);
  const [reason, setReason] = useState(cheque.unpaidReason ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (status === "IMPAYE" && !reason.trim()) {
      setError("Un motif est obligatoire pour passer un chèque en impayé.");
      return;
    }

    setSubmitting(true);
    try {
      const updated = await api.cheques.updateStatus(cheque.id, status, status === "IMPAYE" ? reason : undefined);
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal title={`Statut du chèque N° ${cheque.number}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className={labelClass}>Nouveau statut</p>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-full transition-opacity ${status === s ? "opacity-100 ring-2 ring-offset-1 ring-accent-300" : "opacity-50 hover:opacity-80"}`}
              >
                <StatusBadge status={s} />
              </button>
            ))}
          </div>
        </div>

        {status === "IMPAYE" && (
          <div>
            <label htmlFor="reason" className={labelClass}>
              Motif de l'impayé <span className="text-red-500">*</span>
            </label>
            <textarea
              id="reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provision insuffisante, chèque falsifié, opposition…"
              className="w-full rounded-md border border-ink-200 bg-white px-3.5 py-2 text-[14px] text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
            />
          </div>
        )}

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3.5 py-2 text-[14px] font-medium text-ink-600 transition-colors hover:bg-ink-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={submitting || status === cheque.status && status !== "IMPAYE"}
            className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Mise à jour…" : "Mettre à jour le statut"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

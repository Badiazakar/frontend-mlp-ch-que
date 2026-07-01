import { useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { Bank, Client, Cheque } from "../types";
import { Modal } from "./Modal";
import { inputClass, labelClass } from "./formStyles";

export function ChequeFormModal({
  cheque,
  clients,
  banks,
  onClose,
  onSaved,
}: {
  cheque?: Cheque;
  clients: Client[];
  banks: Bank[];
  onClose: () => void;
  onSaved: (cheque: Cheque) => void;
}) {
  const [number, setNumber] = useState(cheque?.number ?? "");
  const [clientId, setClientId] = useState(cheque?.clientId ?? "");
  const [bankId, setBankId] = useState(cheque?.bankId ?? "");
  const [amount, setAmount] = useState(cheque ? String(cheque.amount) : "");
  const [issueDate, setIssueDate] = useState(cheque?.issueDate ?? "");
  const [dueDate, setDueDate] = useState(cheque?.dueDate ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!clientId || !bankId) {
      setError("Le client et la banque sont obligatoires.");
      return;
    }
    const amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setError("Le montant doit être un nombre positif.");
      return;
    }
    if (!issueDate || !dueDate) {
      setError("Les dates d'émission et d'échéance sont obligatoires.");
      return;
    }
    if (issueDate > dueDate) {
      setError("La date d'émission doit précéder ou égaler la date d'échéance.");
      return;
    }

    setSubmitting(true);
    try {
      if (cheque) {
        const updated = await api.cheques.update(cheque.id, {
          number,
          clientId,
          bankId,
          amount: amountNum,
          issueDate,
          dueDate,
        });
        onSaved(updated);
      } else {
        const created = await api.cheques.create({
          number,
          clientId,
          bankId,
          amount: amountNum,
          issueDate,
          dueDate,
          status: "EN_COURS",
        });
        onSaved(created);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal title={cheque ? "Modifier le chèque" : "Nouveau chèque"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="number" className={labelClass}>
            Numéro de chèque
          </label>
          <input
            id="number"
            required
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className={`${inputClass} font-mono`}
            placeholder="0034526"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="clientId" className={labelClass}>
              Client
            </label>
            <select id="clientId" value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputClass}>
              <option value="">Sélectionner…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bankId" className={labelClass}>
              Banque
            </label>
            <select id="bankId" value={bankId} onChange={(e) => setBankId(e.target.value)} className={inputClass}>
              <option value="">Sélectionner…</option>
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="amount" className={labelClass}>
            Montant (MAD)
          </label>
          <input
            id="amount"
            type="number"
            min="0"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`${inputClass} font-mono tabular`}
            placeholder="45000"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="issueDate" className={labelClass}>
              Date d'émission
            </label>
            <input
              id="issueDate"
              type="date"
              required
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="dueDate" className={labelClass}>
              Date d'échéance
            </label>
            <input
              id="dueDate"
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>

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
            disabled={submitting}
            className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Enregistrement…" : cheque ? "Enregistrer" : "Créer le chèque"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

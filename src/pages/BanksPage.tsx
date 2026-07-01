import { useEffect, useState } from "react";
import { api } from "../api/client";
import { BankFormModal } from "../components/BankFormModal";
import { ConfirmDeleteButton } from "../components/ConfirmDeleteButton";
import type { Bank } from "../types";

type Modal = { kind: "create" } | { kind: "edit"; bank: Bank } | null;

export function BanksPage() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Modal>(null);

  useEffect(() => {
    api.banks.list().then((data) => {
      setBanks(data);
      setLoading(false);
    });
  }, []);

  function upsert(bank: Bank) {
    setBanks((prev) => {
      const exists = prev.some((b) => b.id === bank.id);
      return exists ? prev.map((b) => (b.id === bank.id ? bank : b)) : [...prev, bank];
    });
    setModal(null);
  }

  async function handleDelete(id: string) {
    await api.banks.remove(id);
    setBanks((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between border-b border-ink-200 pb-5">
        <div>
          <h1 className="text-[22px] font-semibold text-ink-950">Banques</h1>
          <p className="mt-1 text-[14px] text-ink-500">Établissements bancaires associés aux chèques.</p>
        </div>
        <button
          onClick={() => setModal({ kind: "create" })}
          className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700"
        >
          Nouvelle banque
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-ink-200 bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50 text-[12px] uppercase tracking-wide text-ink-500">
              <th className="px-4 py-3 font-medium">Banque</th>
              <th className="px-4 py-3 font-medium">Ville</th>
              <th className="px-4 py-3 font-medium">SWIFT</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-ink-400">
                  Chargement…
                </td>
              </tr>
            )}
            {!loading && banks.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-ink-400">
                  Aucune banque enregistrée.
                </td>
              </tr>
            )}
            {banks.map((b) => (
              <tr key={b.id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                <td className="px-4 py-3 font-medium text-ink-800">{b.name}</td>
                <td className="px-4 py-3 text-ink-700">{b.city}</td>
                <td className="px-4 py-3 font-mono tabular text-ink-600">{b.swift}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setModal({ kind: "edit", bank: b })}
                      className="text-[13px] font-medium text-ink-500 hover:text-accent-700"
                    >
                      Modifier
                    </button>
                    <ConfirmDeleteButton onConfirm={() => handleDelete(b.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal?.kind === "create" && <BankFormModal onClose={() => setModal(null)} onSaved={upsert} />}
      {modal?.kind === "edit" && <BankFormModal bank={modal.bank} onClose={() => setModal(null)} onSaved={upsert} />}
    </div>
  );
}

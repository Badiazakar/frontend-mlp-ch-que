import { useEffect, useState } from "react";
import { api } from "../api/client";
import { ClientFormModal } from "../components/ClientFormModal";
import { ConfirmDeleteButton } from "../components/ConfirmDeleteButton";
import type { Client } from "../types";

type Modal = { kind: "create" } | { kind: "edit"; client: Client } | null;

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Modal>(null);

  useEffect(() => {
    api.clients.list().then((data) => {
      setClients(data);
      setLoading(false);
    });
  }, []);

  function upsert(client: Client) {
    setClients((prev) => {
      const exists = prev.some((c) => c.id === client.id);
      return exists ? prev.map((c) => (c.id === client.id ? client : c)) : [...prev, client];
    });
    setModal(null);
  }

  async function handleDelete(id: string) {
    await api.clients.remove(id);
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between border-b border-ink-200 pb-5">
        <div>
          <h1 className="text-[22px] font-semibold text-ink-950">Clients</h1>
          <p className="mt-1 text-[14px] text-ink-500">Sociétés et contacts associés aux chèques émis.</p>
        </div>
        <button
          onClick={() => setModal({ kind: "create" })}
          className="rounded-md bg-accent-600 px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-accent-700"
        >
          Nouveau client
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-ink-200 bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50 text-[12px] uppercase tracking-wide text-ink-500">
              <th className="px-4 py-3 font-medium">Société</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">E-mail</th>
              <th className="px-4 py-3 font-medium">Téléphone</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-400">
                  Chargement…
                </td>
              </tr>
            )}
            {!loading && clients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-400">
                  Aucun client enregistré.
                </td>
              </tr>
            )}
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                <td className="px-4 py-3 font-medium text-ink-800">{c.company}</td>
                <td className="px-4 py-3 text-ink-700">{c.name}</td>
                <td className="px-4 py-3 text-ink-600">{c.email}</td>
                <td className="px-4 py-3 font-mono tabular text-ink-600">{c.phone}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setModal({ kind: "edit", client: c })}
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

      {modal?.kind === "create" && <ClientFormModal onClose={() => setModal(null)} onSaved={upsert} />}
      {modal?.kind === "edit" && (
        <ClientFormModal client={modal.client} onClose={() => setModal(null)} onSaved={upsert} />
      )}
    </div>
  );
}

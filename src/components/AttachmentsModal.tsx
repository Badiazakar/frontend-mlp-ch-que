import { useRef, useState } from "react";
import { api } from "../api/client";
import type { Cheque } from "../types";
import { Modal } from "./Modal";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";
import { formatDate } from "../lib/format";

export function AttachmentsModal({
  cheque,
  onClose,
  onUpdated,
}: {
  cheque: Cheque;
  onClose: () => void;
  onUpdated: (cheque: Cheque) => void;
}) {
  const [current, setCurrent] = useState(cheque);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const updated = await api.cheques.addAttachment(current.id, file);
      setCurrent(updated);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Le téléversement a échoué");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(attachmentId: string) {
    const updated = await api.cheques.removeAttachment(current.id, attachmentId);
    setCurrent(updated);
    onUpdated(updated);
  }

  return (
    <Modal title={`Pièces jointes — Chèque N° ${cheque.number}`} onClose={onClose}>
      <div className="space-y-4">
        {current.attachments.length === 0 ? (
          <p className="text-[13px] text-ink-400">Aucune pièce jointe pour ce chèque.</p>
        ) : (
          <ul className="divide-y divide-ink-100 rounded-md border border-ink-200">
            {current.attachments.map((a) => (
              <li key={a.id} className="flex items-center justify-between px-3.5 py-2.5">
                <div className="min-w-0">
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-[13px] font-medium text-accent-700 hover:underline"
                  >
                    {a.filename}
                  </a>
                  <p className="text-[12px] text-ink-400">Ajouté le {formatDate(a.uploadedAt)}</p>
                </div>
                <ConfirmDeleteButton onConfirm={() => handleRemove(a.id)} />
              </li>
            ))}
          </ul>
        )}

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div>
          <input ref={fileInput} type="file" className="hidden" onChange={handleFileChange} />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="rounded-md border border-ink-200 bg-white px-3.5 py-2 text-[13px] font-medium text-ink-700 transition-colors hover:border-accent-300 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? "Envoi…" : "Ajouter un document"}
          </button>
          <p className="mt-2 text-[12px] text-ink-400">
            Démo locale — les fichiers restent disponibles pour la session en cours du navigateur.
          </p>
        </div>
      </div>
    </Modal>
  );
}

import { useEffect, useState } from "react";

export function ConfirmDeleteButton({
  onConfirm,
  label = "Supprimer",
}: {
  onConfirm: () => void | Promise<void>;
  label?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  if (error) {
    return <span className="text-[12px] text-red-600">{error}</span>;
  }

  if (confirming) {
    return (
      <button
        type="button"
        disabled={deleting}
        onClick={async () => {
          setDeleting(true);
          try {
            await onConfirm();
            setConfirming(false);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Suppression impossible");
            setConfirming(false);
          } finally {
            setDeleting(false);
          }
        }}
        className="text-[13px] font-medium text-red-600 hover:text-red-700 disabled:opacity-60"
      >
        {deleting ? "Suppression…" : "Confirmer ?"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="text-[13px] font-medium text-ink-400 hover:text-red-600"
    >
      {label}
    </button>
  );
}

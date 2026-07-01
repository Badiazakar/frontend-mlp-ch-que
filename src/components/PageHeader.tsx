export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8 border-b border-ink-200 pb-5">
      <h1 className="text-[22px] font-semibold text-ink-950">{title}</h1>
      {description && <p className="mt-1 text-[14px] text-ink-500">{description}</p>}
    </div>
  );
}

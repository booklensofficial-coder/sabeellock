export default function StatusToast({ toast }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none flex max-w-xs items-center justify-center rounded-xl border px-4 py-2.5 text-center text-xs font-semibold shadow-lg ${
        toast.type === 'error'
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-white text-emerald-800'
      }`}
    >
      <span>{toast.message}</span>
    </div>
  );
}

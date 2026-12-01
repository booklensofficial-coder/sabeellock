export default function StatusToast({ toast }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none flex max-w-xs items-center justify-center rounded-xl border px-4 py-2.5 text-center text-xs font-semibold shadow-2xl ${
        toast.type === 'error'
          ? 'border-red-400 bg-red-950 text-red-50'
          : 'border-emerald-400 bg-[#14161a] text-emerald-100'
      }`}
    >
      <span>{toast.message}</span>
    </div>
  );
}

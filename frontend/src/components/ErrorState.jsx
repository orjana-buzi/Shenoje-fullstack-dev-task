export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="grid place-items-center gap-3 p-10 text-center">
      <p className="text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={() => onRetry()}
        className="rounded-md border border-slate-200 bg-white px-3 py-1 text-sm hover:bg-slate-50"
      >
        Provo përsëri
      </button>
    </div>
  );
}

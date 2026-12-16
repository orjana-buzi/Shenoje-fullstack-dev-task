export default function Skeleton() {
  return (
    <div role="status" className="space-y-3 p-6">
      <span className="sr-only">Duke u ngarkuar…</span>
      <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
      <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
    </div>
  );
}

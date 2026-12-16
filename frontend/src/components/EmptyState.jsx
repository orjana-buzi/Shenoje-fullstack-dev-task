export default function EmptyState({ title, description }) {
  return (
    <div role="status" className="p-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

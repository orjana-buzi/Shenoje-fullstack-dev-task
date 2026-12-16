export default function PageHeader({ title, description, children }) {
  return (
    <header className="sticky top-0 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
      <div className="mr-auto">
        <h1 className="text-lg font-semibold">{title}</h1>
        {description && <p className="text-sm text-slate-500">{description}</p>}
      </div>
      {children}
    </header>
  );
}

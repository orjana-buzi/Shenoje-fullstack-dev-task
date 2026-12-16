import UserPicker from './UserPicker.jsx';

export default function MobileHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-2 md:hidden">
      <p className="shrink-0 font-semibold">Shënime Takimesh</p>
      <div className="max-w-44 grow basis-28">
        <UserPicker />
      </div>
    </header>
  );
}

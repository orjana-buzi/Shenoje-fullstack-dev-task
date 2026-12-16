import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import { useConfirmLeave } from './UnsavedChanges.jsx';

export default function UserPicker() {
  const { users, userId, switchUser } = useCurrentUser();
  const confirmLeave = useConfirmLeave();

  const handleChange = (event) => {
    const nextId = Number(event.target.value);
    confirmLeave(() => switchUser(nextId));
  };

  return (
    <label className="block text-xs text-slate-500">
      <span className="sr-only md:not-sr-only">Përdoruesi</span>
      <span className="relative block md:mt-1">
        <select
          value={userId}
          onChange={handleChange}
          className="w-full appearance-none rounded-md border border-slate-200 bg-white py-1.5 pr-9 pl-2 text-base text-slate-900 pointer-fine:text-sm"
        >
          {users.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 fill-none stroke-current stroke-2"
        >
          <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  );
}

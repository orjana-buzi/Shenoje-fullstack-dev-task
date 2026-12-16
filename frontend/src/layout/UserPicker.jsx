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
      Përdoruesi
      <select
        value={userId}
        onChange={handleChange}
        className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-base text-slate-900 pointer-fine:text-sm"
      >
        {users.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

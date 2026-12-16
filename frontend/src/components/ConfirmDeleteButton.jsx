import { useEffect, useRef } from 'react';

// One double click or a held Enter must not confirm the delete.
const ignoreHeldEnter = (event) => {
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
};

export default function ConfirmDeleteButton({ isConfirming, onConfirmingChange, onDelete, ...props }) {
  const buttonRef = useRef(null);

  // Escape or a click anywhere else cancels the delete.
  useEffect(() => {
    if (!isConfirming) return undefined;

    const cancelOnEscape = ({ key }) => key === 'Escape' && onConfirmingChange(false);
    const cancelOnClickOutside = ({ target }) =>
      !buttonRef.current.contains(target) && onConfirmingChange(false);

    document.addEventListener('keydown', cancelOnEscape);
    document.addEventListener('pointerdown', cancelOnClickOutside);
    return () => {
      document.removeEventListener('keydown', cancelOnEscape);
      document.removeEventListener('pointerdown', cancelOnClickOutside);
    };
  }, [isConfirming, onConfirmingChange]);

  const handleClick = (event) => {
    if (event.detail > 1) return;

    onConfirmingChange(!isConfirming);
    if (isConfirming) onDelete();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onKeyDown={ignoreHeldEnter}
      className={`ml-7 justify-self-start rounded-md px-3 py-1 disabled:opacity-50 sm:ml-0 sm:w-40 sm:px-0 ${isConfirming ? 'bg-red-600 font-medium text-white' : 'text-red-600 hover:bg-red-50'}`}
      {...props}
    >
      {isConfirming ? 'Konfirmo fshirjen' : 'Fshi përgjithmonë'}
    </button>
  );
}

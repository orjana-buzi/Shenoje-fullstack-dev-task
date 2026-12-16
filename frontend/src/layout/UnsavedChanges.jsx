import { createContext, use, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { removeDraft } from '../lib/drafts.js';

const UnsavedChangesContext = createContext(null);

const isReloadKey = ({ key, metaKey, ctrlKey }) =>
  key === 'F5' || ((metaKey || ctrlKey) && key.toLowerCase() === 'r');

// Asks before leaving the page while isUnsaved is true.
export const useUnsavedChanges = (isUnsaved, draftKey) => {
  const { isUnsavedRef, setIsUnsaved, setWaiting } = use(UnsavedChangesContext);

  useEffect(() => {
    if (!isUnsaved) return undefined;

    const reload = () => {
      removeDraft(draftKey);
      window.location.reload();
    };
    const askBeforeReload = (event) => {
      if (!isReloadKey(event)) return;
      event.preventDefault();
      setWaiting({ leave: reload });
    };

    isUnsavedRef.current = true;
    setIsUnsaved(true);
    window.addEventListener('keydown', askBeforeReload);
    return () => {
      isUnsavedRef.current = false;
      setIsUnsaved(false);
      setWaiting(null);
      window.removeEventListener('keydown', askBeforeReload);
    };
  }, [isUnsaved, draftKey, isUnsavedRef, setIsUnsaved, setWaiting]);
};

// For leaving without a link, e.g. switching user.
export const useConfirmLeave = () => use(UnsavedChangesContext).confirmLeave;

export function UnsavedChangesProvider({ children }) {
  const isUnsavedRef = useRef(false); // The blocker needs the value right away.
  const [isUnsaved, setIsUnsaved] = useState(false);
  const [waiting, setWaiting] = useState(null); // A user switch or reload that needs an answer.

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isUnsavedRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  // The save finished while the dialog was open.
  useEffect(() => {
    if (!isUnsaved && blocker.state === 'blocked') blocker.reset();
  }, [isUnsaved, blocker]);

  const confirmLeave = (leave) => {
    if (isUnsavedRef.current) setWaiting({ leave });
    else leave();
  };

  const handleStay = () => {
    blocker.reset?.();
    setWaiting(null);
  };

  const handleLeave = () => {
    blocker.proceed?.();
    waiting?.leave();
    setWaiting(null);
  };

  return (
    <UnsavedChangesContext value={{ isUnsavedRef, setIsUnsaved, setWaiting, confirmLeave }}>
      {children}
      {(blocker.state === 'blocked' || waiting) && (
        <ConfirmDialog
          title="Keni ndryshime të paruajtura"
          text="Nëse largoheni tani, ndryshimet mund të humbasin."
          safeLabel="Qëndro"
          dangerLabel="Largohu pa ruajtur"
          onSafe={handleStay}
          onDanger={handleLeave}
        />
      )}
    </UnsavedChangesContext>
  );
}

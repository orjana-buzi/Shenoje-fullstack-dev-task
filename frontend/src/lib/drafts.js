import { useEffect } from 'react';

const warnBeforeUnload = (event) => event.preventDefault();

export const getDraftKey = (userId, noteId) => `shenime.draft.${userId}.${noteId}`;

export const readDraft = (draftKey) => {
  try {
    return JSON.parse(localStorage.getItem(draftKey));
  } catch {
    return null;
  }
};

export const removeDraft = (draftKey) => {
  localStorage.removeItem(draftKey);
  window.removeEventListener('beforeunload', warnBeforeUnload);
};

const saveDraft = (draftKey, draft) => {
  try {
    localStorage.setItem(draftKey, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
};

// A refresh or a closed tab skips the cleanup, so the draft is still there next time.
export const useKeepDraft = (draftKey, { title, body }, isUnsaved) => {
  useEffect(() => {
    if (!isUnsaved) return undefined;

    // No room for the draft: use the browser's own warning.
    const isKept = saveDraft(draftKey, { title, body });
    if (!isKept) window.addEventListener('beforeunload', warnBeforeUnload);

    return () => removeDraft(draftKey);
  }, [draftKey, title, body, isUnsaved]);
};

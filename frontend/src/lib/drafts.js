import { useEffect } from 'react';
import { readItem, removeItem, writeItem } from './storage.js';

const warnBeforeUnload = (event) => event.preventDefault();

export const getDraftKey = (userId, noteId) => `shenime.draft.${userId}.${noteId}`;

export const readDraft = (draftKey) => {
  try {
    const draft = JSON.parse(readItem(draftKey));
    return typeof draft?.title === 'string' && typeof draft?.body === 'string' ? draft : null;
  } catch {
    return null;
  }
};

export const removeDraft = (draftKey) => {
  removeItem(draftKey);
  window.removeEventListener('beforeunload', warnBeforeUnload);
};

// A refresh or a closed tab skips the cleanup, so the draft is still there next time.
export const useKeepDraft = (draftKey, { title, body }, isUnsaved) => {
  useEffect(() => {
    if (!isUnsaved) return undefined;

    // No room for the draft: use the browser's own warning.
    const isKept = writeItem(draftKey, JSON.stringify({ title, body }));
    if (!isKept) window.addEventListener('beforeunload', warnBeforeUnload);

    return () => removeDraft(draftKey);
  }, [draftKey, title, body, isUnsaved]);
};

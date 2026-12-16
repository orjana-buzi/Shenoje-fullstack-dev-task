import { useOwnNotes, useSharedNotes, useTrashedNotes } from '../api/hooks.js';

// The pages in the sidebar and in the phone tabs, with their counts.
export const useViews = () => {
  const own = useOwnNotes().data;
  const shared = useSharedNotes().data;
  const trashed = useTrashedNotes().data;

  return [
    { path: '/notes', label: 'Shënimet e mia', shortLabel: 'Të miat', count: own?.length ?? '–' },
    { path: '/shared', label: 'Të ndara me mua', shortLabel: 'Të ndara', count: shared?.length ?? '–' },
    { path: '/trash', label: 'Koshi', shortLabel: 'Koshi', count: trashed?.length ?? '–' },
  ];
};

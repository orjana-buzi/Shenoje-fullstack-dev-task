import { useEffect } from 'react';

// Names the browser tab.
export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = `${title} · Shënime Takimesh`;
  }, [title]);
};

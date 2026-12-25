import { type RefCallback, useCallback, useState } from 'react';

/**
 * Follow the initial fragment and browser history without closing other answers.
 */
export function useFaqExpansion(): {
  expanded: Readonly<Record<string, boolean>>;
  setQuestionExpanded: (key: string, isExpanded: boolean) => void;
  watchPermalinks: RefCallback<HTMLDivElement>;
} {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const setQuestionExpanded = useCallback((key: string, isExpanded: boolean) => {
    setExpanded((previous) => ({ ...previous, [key]: isExpanded }));
  }, []);

  const watchPermalinks = useCallback((list: HTMLDivElement | null) => {
    if (!list) {
      return;
    }

    const openLinkedQuestion = (): void => {
      if (!window.location.hash) {
        return;
      }

      const target = document.getElementById(window.location.hash.slice(1));

      if (target?.parentElement === list) {
        setQuestionExpanded(target.id, true);
        target.scrollIntoView();
      }
    };

    openLinkedQuestion();
    window.addEventListener('hashchange', openLinkedQuestion);

    return () => window.removeEventListener('hashchange', openLinkedQuestion);
  }, [setQuestionExpanded]);

  return { expanded, setQuestionExpanded, watchPermalinks };
}

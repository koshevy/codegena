import type { editor as monaco } from 'monaco-editor';
import { type RefObject, useEffect } from 'react';

/**
 * Keeps the editor's last line and scroll controls clear of a host overlay.
 */
export function useCodeEditorScrollInset(
  editor: monaco.IStandaloneCodeEditor | null | undefined,
  insetRef?: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const inset = insetRef?.current;

    if (!editor || !inset) {
      return;
    }

    const { padding, scrollbar } = editor.getRawOptions();
    const bottom = padding?.bottom ?? 0;
    const horizontal = scrollbar?.horizontal ?? 'auto';

    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;

      editor.updateOptions({
        padding: { ...padding, bottom: bottom + height },
        scrollbar: { horizontal: height > 0 ? 'hidden' : horizontal },
      });
    });

    observer.observe(inset);

    return () => {
      observer.disconnect();

      if (!editor.getModel()) {
        return;
      }

      editor.updateOptions({
        padding: { ...padding, bottom },
        scrollbar: { horizontal },
      });
    };
  }, [editor, insetRef]);
}

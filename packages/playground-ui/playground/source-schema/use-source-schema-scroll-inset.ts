import type { OnMount } from '@monaco-editor/react';
import { type RefObject, useEffect } from 'react';

export function useSourceSchemaScrollInset(
  editorMount: Parameters<OnMount> | null,
  insetRef: RefObject<HTMLDivElement | null>,
): void {
  useEffect(() => {
    const inset = insetRef.current;

    if (!editorMount || !inset) {
      return;
    }

    const [editor, monaco] = editorMount;
    const padding = editor.getRawOptions().padding;
    const bottom = padding?.bottom ?? 0;
    const horizontal = editor.getRawOptions().scrollbar?.horizontal ?? 'auto';
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;

      editor.updateOptions({
        padding: { ...padding, bottom: bottom + height },
        scrollbar: { horizontal: height > 0 ? 'hidden' : horizontal },
      });
    });

    let revealFrame = 0;
    const layout = editor.onDidLayoutChange(() => {
      if (!editor.hasTextFocus()
        || !editor.getDomNode()?.closest('[data-playground-keyboard]')) {
        return;
      }

      window.cancelAnimationFrame(revealFrame);
      revealFrame = window.requestAnimationFrame(() => {
        const position = editor.getPosition();

        if (position && editor.hasTextFocus()) {
          editor.revealPositionInCenterIfOutsideViewport(
            position,
            monaco.editor.ScrollType.Immediate,
          );
        }
      });
    });

    observer.observe(inset);

    return () => {
      observer.disconnect();
      layout.dispose();
      window.cancelAnimationFrame(revealFrame);
    };
  }, [editorMount, insetRef]);
}

import { useCodeEditorScrollInset } from '@codegena/ui-unified/code-editor';
import type { OnMount } from '@monaco-editor/react';
import { type RefObject, useEffect } from 'react';

export function useSourceSchemaScrollInset(
  editorMount: Parameters<OnMount> | null,
  insetRef: RefObject<HTMLDivElement | null>,
): void {
  useCodeEditorScrollInset(editorMount?.[0], insetRef);

  useEffect(() => {
    if (!editorMount || !insetRef.current) {
      return;
    }

    const [editor, monaco] = editorMount;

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

    return () => {
      layout.dispose();
      window.cancelAnimationFrame(revealFrame);
    };
  }, [editorMount, insetRef]);
}

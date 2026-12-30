import type { Screen } from 'mobilewright';

type NativeNode = Awaited<ReturnType<Screen['viewTree']>>[number];

export function findFocusedInput(node: NativeNode): NativeNode | undefined {
  const isTextInput = /^(?:SearchField|(?:Secure)?Text(?:Field|View))$/.test(node.type);

  if (isTextInput && node.isFocused && node.isVisible) {
    return node;
  }

  for (const child of node.children) {
    const input = findFocusedInput(child);

    if (input) {
      return input;
    }
  }

  return undefined;
}

export function measureFocusedCaret(): {
  x: number;
  y: number;
  width: number;
  height: number;
  inputWidth: number;
} | null {
  const input = document.activeElement;
  const editorCaret = input?.closest('.monaco-editor')
    ?.querySelector('.cursors-layer > .cursor')
    ?.getBoundingClientRect();

  if (input && editorCaret?.height) {
    const editorInputBounds = input.getBoundingClientRect();

    return {
      x: editorCaret.x - editorInputBounds.x,
      y: editorCaret.y - editorInputBounds.y,
      width: editorCaret.width,
      height: editorCaret.height,
      inputWidth: editorInputBounds.width,
    };
  }

  const isSingleLine = input instanceof HTMLInputElement;

  if (!isSingleLine && !(input instanceof HTMLTextAreaElement)) {
    return null;
  }

  const { selectionStart, selectionEnd } = input;

  if (selectionStart === null || selectionStart !== selectionEnd || input.readOnly) {
    return null;
  }

  const style = getComputedStyle(input);
  const paddingLeft = Number(style.paddingLeft.replace('px', ''));
  const paddingRight = Number(style.paddingRight.replace('px', ''));
  const paddingTop = Number(style.paddingTop.replace('px', ''));
  const insetLeft = paddingLeft + input.clientLeft;
  const insetTop = paddingTop + input.clientTop;
  const contentWidth = input.clientWidth - paddingLeft - paddingRight;
  const mirror = document.createElement('div');

  Object.assign(mirror.style, {
    position: 'fixed',
    inset: '0 auto auto 0',
    visibility: 'hidden',
    width: `${contentWidth}px`,
    font: style.font,
    letterSpacing: style.letterSpacing,
    tabSize: style.tabSize,
    textAlign: style.textAlign,
    direction: style.direction,
    whiteSpace: isSingleLine ? 'pre' : 'pre-wrap',
    overflowWrap: 'break-word',
  });

  const text = document.createTextNode(`${input.value}\u{200B}`);

  mirror.append(text);
  document.body.append(mirror);

  const range = document.createRange();

  range.setStart(text, selectionStart);
  range.collapse(true);

  const caret = range.getBoundingClientRect();
  const inputBounds = input.getBoundingClientRect();
  const y = isSingleLine
    ? (inputBounds.height - caret.height) / 2
    : insetTop + caret.y - input.scrollTop;

  mirror.remove();

  return {
    x: insetLeft + caret.x - input.scrollLeft - 1,
    y,
    width: 2,
    height: caret.height,
    inputWidth: inputBounds.width,
  };
}

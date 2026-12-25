export interface AnsiSegment {
  classNames: string[];
  text: string;
}

interface AnsiState {
  background?: string;
  foreground?: string;
  isBold: boolean;
  isDim: boolean;
}

const foregroundNames: Record<number, string> = {
  30: 'black',
  31: 'red',
  32: 'green',
  33: 'yellow',
  34: 'blue',
  35: 'magenta',
  36: 'cyan',
  37: 'white',
  90: 'bright-black',
  91: 'bright-red',
  92: 'bright-green',
  93: 'bright-yellow',
  94: 'bright-blue',
  95: 'bright-magenta',
  96: 'bright-cyan',
  97: 'bright-white',
};

// eslint-disable-next-line no-control-regex
const sgrPattern = /\u{1B}\[([\d;]*)m/gu;

function applyCode(state: AnsiState, code: number): AnsiState {
  if (code === 0) {
    return { isBold: false, isDim: false };
  }

  if (code === 1 || code === 2) {
    return code === 1 ? { ...state, isBold: true } : { ...state, isDim: true };
  }

  if (code === 22) {
    return { ...state, isBold: false, isDim: false };
  }

  if (code === 39) {
    return { ...state, foreground: undefined };
  }

  if (code === 49) {
    return { ...state, background: undefined };
  }

  if (foregroundNames[code]) {
    return { ...state, foreground: foregroundNames[code] };
  }

  const background = foregroundNames[code - 10];

  return background ? { ...state, background } : state;
}

function getClassNames({
  background,
  foreground,
  isBold,
  isDim,
}: AnsiState): string[] {
  return [
    foreground && `ansi-${foreground}-fg`,
    background && `ansi-${background}-bg`,
    isBold && 'ansi-bold',
    isDim && 'ansi-dim',
  ].filter((className): className is string => !!className);
}

/**
 * Splits terminal text with SGR color codes into styled segments.
 * Other escape sequences are not supported.
 */
export function parseAnsi(text: string): AnsiSegment[] {
  const segments: AnsiSegment[] = [];
  let state: AnsiState = { isBold: false, isDim: false };
  let lastIndex = 0;

  for (const match of text.matchAll(sgrPattern)) {
    const plainText = text.slice(lastIndex, match.index);

    if (plainText) {
      segments.push({ classNames: getClassNames(state), text: plainText });
    }

    const codes = match[1] ? match[1].split(';').map(Number) : [0];

    state = codes.reduce((nextState, code) => applyCode(nextState, code), state);
    lastIndex = match.index + match[0].length;
  }

  const restText = text.slice(lastIndex);

  if (restText) {
    segments.push({ classNames: getClassNames(state), text: restText });
  }

  return segments;
}

const glyphs = {
  A: ['0111110', '1100011', '1100011', '1111111', '1100011', '1100011', '1100011'],
  C: [
    '0111111',
    '0111111',
    '1100000',
    '1100000',
    '1100000',
    '1100000',
    '1100000',
    '1100000',
    '0111111',
    '0111111',
  ],
  D: ['1111100', '1100110', '1100011', '1100011', '1100011', '1100110', '1111100'],
  E: ['1111110', '1100000', '1100000', '1111100', '1100000', '1100000', '1111110'],
  G: ['0111110', '1100000', '1100000', '1101111', '1100011', '1100011', '0111110'],
  N: ['1100011', '1110011', '1110011', '1101011', '1100111', '1100111', '1100011'],
  O: [
    '01111110',
    '01111110',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '01111110',
    '01111110',
  ],
};

const letters = ['C', 'O', 'D', 'E', 'G', 'E', 'N', 'A'] as const;
const glyphSize = 168;
const outlineOffsetX = 8;
const outlineOffsetY = 10;

export const preloaderViewBox = `0 0 ${glyphSize + outlineOffsetX + 1} ${
  glyphSize + outlineOffsetY + 1
}`;
export const preloaderOutlineOffset = `translate(${outlineOffsetX} ${outlineOffsetY})`;
export const preloaderFramePercent = 100 / letters.length;

function mapPixelToPaths(
  glyph: string[],
  column: number,
  row: number,
  pixelSize: number,
  glyphInset: number,
): {
  fill: string;
  outline: string;
} {
  const x = glyphInset + column * pixelSize;
  const y = row * pixelSize;
  const hasTopEdge = glyph[row - 1]?.[column] !== '1';
  const hasBottomEdge = glyph[row + 1]?.[column] !== '1';
  const hasLeftEdge = glyph[row][column - 1] !== '1';
  const hasRightEdge = glyph[row][column + 1] !== '1';

  return {
    fill: `M${x} ${y}h${pixelSize}v${pixelSize}h-${pixelSize}Z`,
    outline: [
      hasTopEdge ? `M${x} ${y}h${pixelSize}` : '',
      hasBottomEdge ? `M${x} ${y + pixelSize}h${pixelSize}` : '',
      hasLeftEdge ? `M${x} ${y}v${pixelSize}` : '',
      hasRightEdge ? `M${x + pixelSize} ${y}v${pixelSize}` : '',
    ].join(''),
  };
}

function mapLetterToFrame(letter: keyof typeof glyphs, index: number): {
  fill: string;
  index: number;
  letter: keyof typeof glyphs;
  outline: string;
} {
  const glyph = glyphs[letter];
  const pixelSize = glyphSize / glyph.length;
  const glyphWidth = glyph[0].length * pixelSize;
  const glyphInset = (glyphSize - glyphWidth) / 2;

  const pixels = glyph.flatMap((row, y) => [...row].flatMap((pixel, x) => (
    pixel === '1' ? [mapPixelToPaths(glyph, x, y, pixelSize, glyphInset)] : []
  )));

  return {
    index,
    letter,
    fill: pixels.map(({ fill }) => fill).join(''),
    outline: pixels.map(({ outline }) => outline).join(''),
  };
}

export const preloaderFrames = letters.map((letter, index) => (
  mapLetterToFrame(letter, index)
));

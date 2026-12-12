import { formatPlaygroundSource } from './format-playground-source';

describe('formatPlaygroundSource', () => {
  it('preserves comments, numeric literals and string escapes', () => {
    const source = String.raw`{/* source */"maximum":9007199254740993,"x":"\u0041",}`;
    const expected = [
      '{ /* source */',
      '  "maximum": 9007199254740993,',
      String.raw`  "x": "\u0041",`,
      '}',
      '',
    ].join('\n');

    expect(formatPlaygroundSource(source)).toBe(expected);
    expect(formatPlaygroundSource(expected)).toBe(expected);
  });
});

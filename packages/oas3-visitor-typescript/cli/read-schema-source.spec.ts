import {
  getSchemaFileName,
  resolveSchemaLocation,
  stdinSchemaLocation,
} from './read-schema-source';

describe('schema URL filenames', () => {
  it.each([
    ['C%3Arecord.json', 'C:record.json'],
    ['ticket%20record.json', 'ticket record.json'],
    ['ticket%2Frecord.json', 'ticket%2Frecord.json'],
    ['ticket%5Crecord.json', 'ticket%5Crecord.json'],
    ['ticket%0Arecord.json', 'ticket%0Arecord.json'],
    ['ticket%record.json', 'ticket%record.json'],
    ['', 'schema.json'],
  ])('uses a portable source filename for /%s', (path, expected) => {
    const url = new URL(`https://example.test/${path}?revision=2#details`);

    expect(getSchemaFileName(url)).toBe(expected);
  });
});

describe('schema locations', () => {
  it.each([undefined, '', '-', true])('reads stdin for %p', (input) => {
    expect(resolveSchemaLocation(input as string | undefined)).toBe(stdinSchemaLocation);
    expect(getSchemaFileName(stdinSchemaLocation)).toBe('schema.json');
  });

  it('keeps file paths and URLs', () => {
    expect(resolveSchemaLocation('https://example.test/api.json')).toBeInstanceOf(URL);
    expect(resolveSchemaLocation('api.json')).toMatch(/api\.json$/);
  });
});

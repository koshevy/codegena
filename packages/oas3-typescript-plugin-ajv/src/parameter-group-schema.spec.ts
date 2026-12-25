import { extractTransitiveNodesFromSchema } from '@codegena/oas3-core/transitive-parser';
import Ajv from 'ajv';
import { escapeFragment } from 'ajv/dist/compile/util.js';

import { parameterGroupSchema } from './parameter-group-schema';

describe('OpenAPI parameter group schemas', () => {
  it('preserves referenced query constraints and header declarations', () => {
    const specification = {
      'openapi': '3.1.0',
      'info': { title: 'Records', version: '1.0.0' },
      'paths': {
        '/records': {
          get: {
            operationId: 'getRecords',
            parameters: [
              { $ref: '#/x-shared/Limit' },
              { in: 'header', name: 'X-Count', schema: { type: 'string' } },
            ],
            requestBody: {
              content: { 'application/json': { schema: { type: 'object' } } },
              headers: { 'X-Count': { $ref: '#/components/headers/schema' } },
            },
            responses: {
              200: {
                description: 'Records',
                headers: {
                  'X-Trace': { $ref: '#/x-shared/content/Trace' },
                  'X-Count': { $ref: '#/components/headers/schema' },
                },
              },
            },
          },
        },
      },
      'components': {
        headers: {
          schema: {
            content: { 'application/json': { schema: { type: 'integer' } } },
          },
        },
      },
      'x-shared': {
        Limit: {
          in: 'query', name: 'limit', required: true,
          schema: { type: 'integer', schema: {} },
        },
        content: {
          Trace: { required: true, schema: { type: 'string', schema: {} } },
        },
      },
    };
    const nodes = extractTransitiveNodesFromSchema({
      jsoncTextData: JSON.stringify(specification),
      srcFileId: 'records.json',
    });
    const operation = nodes.find(({ type }) => type === 'entrypointRecord');

    if (operation?.type !== 'entrypointRecord') {
      throw new Error('Missing GET /records operation.');
    }

    const query = operation.queryParameters;
    const requestHeaders = operation.request?.headers;
    const responseHeaders = operation.response?.headers?.['200'];

    if (!query || !requestHeaders || !responseHeaders) {
      throw new Error('Missing query parameters or headers.');
    }

    const specId = 'https://example.test/records.json';
    const reference = (path: string[]): string => (
      specId + '#' + path.map((key) => '/' + escapeFragment(key)).join('')
    );

    const ajv = new Ajv({ strict: false });

    ajv.addSchema(specification, specId);

    const validateQuery = ajv.compile(parameterGroupSchema(query, reference));
    const validateRequest = ajv.compile(parameterGroupSchema(requestHeaders, reference));

    const validateResponse = ajv.compile(
      parameterGroupSchema(responseHeaders, reference),
    );

    expect(validateQuery({ limit: 1 })).toBe(true);
    expect(validateQuery({ limit: 'wrong' })).toBe(false);
    expect(validateQuery({})).toBe(false);
    expect(validateRequest({ 'X-Count': 5 })).toBe(true);
    expect(validateRequest({ 'X-Count': 'five' })).toBe(true);
    expect(validateRequest({ 'X-Count': false })).toBe(false);

    expect(validateResponse({ 'X-Trace': 'ok', 'X-Count': 5 })).toBe(true);
    expect(validateResponse({ 'X-Trace': 'ok' })).toBe(true);
    expect(validateResponse({ 'X-Count': 5 })).toBe(false);
    expect(validateResponse({ 'X-Trace': 'ok', 'X-Count': 'wrong' })).toBe(false);
  });
});

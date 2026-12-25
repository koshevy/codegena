import type {
  ContentTypeRecordTransitiveNode, JsonSchemaTransitiveNode,
  ResponseHeadersRecordTransitiveNode, ResponseRecordTransitiveNode,
  StructureTransitiveNode, TransitiveNode,
} from '@codegena/oas3-core/transitive-node';

export type GuardSchema = TransitiveNode['source'] | StructureTransitiveNode;

export interface GuardCase {
  schema?: GuardSchema;
  code?: number | string;
  contentType?: string;
}

export interface GuardPlan {
  cases: GuardCase[];
  selectors?: { codes: (number | string)[]; contentTypes: string[] };
}

const nodesWithoutGuards: readonly TransitiveNode['type'][] = [
  'openApiDocument',
  'entrypointRecord',
  'responseContentRecord',
  'contentTypeRecord',
];

function getPayloadCases(
  content: ContentTypeRecordTransitiveNode | undefined,
  code?: GuardCase['code'],
): GuardCase[] {
  return Object.entries(content?.subTypes ?? {}).flatMap(([contentType, payload]) => (
    mapPayloadToCase(contentType, payload)
  ));

  function mapPayloadToCase(
    contentType: string, payload?: JsonSchemaTransitiveNode,
  ): GuardCase[] {
    const source = payload?.source;

    if (!source) {
      return [];
    }

    const schema = source.jsonPath.at(-1) === 'schema' ? source : undefined;

    return [{ schema, code, contentType }];
  }
}

function toStatusSelector(status: string): number | string {
  return /^\d+$/.test(status) ? Number(status) : status;
}

function getResponseCases({
  content, headers,
}: ResponseRecordTransitiveNode): GuardCase[] {
  const contentByStatus = content?.subTypes ?? {};
  const statuses = new Set([
    ...Object.keys(contentByStatus),
    ...Object.keys(headers ?? {}),
  ]);

  return [...statuses].flatMap((status) => mapStatusToCases(status));

  function mapStatusToCases(status: string): GuardCase[] {
    const code = toStatusSelector(status);
    const cases = getPayloadCases(contentByStatus[status], code);

    return cases.length ? cases : [{ code }];
  }
}

function createPayloadPlan(cases: GuardCase[]): GuardPlan | undefined {
  const { codes, contentTypes, hasSchema } = cases.reduce(
    function collectSelectors(plan, { code, contentType, schema }) {
      if (code !== undefined) {
        plan.codes.add(code);
      }

      if (contentType !== undefined) {
        plan.contentTypes.add(contentType);
      }

      plan.hasSchema ||= schema !== undefined;

      return plan;
    },
    {
      codes: new Set<NonNullable<GuardCase['code']>>(),
      contentTypes: new Set<string>(),
      hasSchema: false,
    },
  );

  if (!hasSchema) {
    return;
  }

  const hasMediaSelector = contentTypes.size > 1;
  const selectors = hasMediaSelector || codes.size > 1
    ? {
        codes: [...codes],
        contentTypes: hasMediaSelector ? [...contentTypes] : [],
      }
    : undefined;

  return { cases, selectors };
}

function getResponseHeadersPlan(node: ResponseHeadersRecordTransitiveNode): GuardPlan {
  const { cases, selectors } = node.statuses.reduce<Required<GuardPlan>>(
    (plan, status) => {
      const code = toStatusSelector(status);

      plan.cases.push({ code, schema: node.headers[status] });
      plan.selectors.codes.push(code);

      return plan;
    },
    { cases: [], selectors: { codes: [], contentTypes: [] } },
  );

  return { cases, selectors: cases.length > 1 ? selectors : undefined };
}

export function isParameterStructure(
  node: TransitiveNode,
): node is StructureTransitiveNode {
  return node.type === 'structure' && !Object.hasOwn(node, 'additionalProperties');
}

export function getGuardPlan(node: TransitiveNode): GuardPlan | undefined {
  if (node.type === 'responseHeadersRecord') {
    return getResponseHeadersPlan(node);
  }

  if (node.type === 'requestRecord') {
    return createPayloadPlan(getPayloadCases(node.content));
  }

  if (node.type === 'responseRecord') {
    return createPayloadPlan(getResponseCases(node));
  }

  if (nodesWithoutGuards.includes(node.type)) {
    return;
  }

  const schema = isParameterStructure(node) ? node : node.source;

  return { cases: [{ schema }] };
}

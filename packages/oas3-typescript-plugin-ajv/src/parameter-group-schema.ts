import type {
  StructureTransitiveNode, TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import type { AnySchemaObject } from 'ajv';
import { escapeJsonPointer } from 'ajv/dist/compile/util.js';
import { findNodeAtLocation, getNodePath, type Node } from 'jsonc-parser';

function isHeaderDeclaration(node: Node, headerNode?: Node): boolean {
  if (node === headerNode) {
    return true;
  }

  const reference: unknown = headerNode
    && findNodeAtLocation(headerNode, ['$ref'])?.value;

  return typeof reference === 'string' && reference === (
    '#/' + getNodePath(node).map((key) => escapeJsonPointer(String(key))).join('/')
  );
}

function getSchemaAndDeclaration(
  { node, jsonPath }: TransitiveNode['source'], headerNode?: Node,
): { schema?: Node; declaration: Node } {
  const schemaOwner = node.parent?.parent;

  const isNestedSchema = schemaOwner && jsonPath.at(-1) === 'schema'
    && !isHeaderDeclaration(node, headerNode);

  if (isNestedSchema) {
    const mediaTypeName: unknown = schemaOwner.parent?.children?.[0]?.value;
    const contentProperty = schemaOwner.parent?.parent?.parent;
    const isMediaEntry = typeof mediaTypeName === 'string' && mediaTypeName.includes('/');
    const isContentSchema = isMediaEntry
      && contentProperty?.children?.[0]?.value === 'content'
      && !isHeaderDeclaration(schemaOwner, headerNode);

    const mediaOwner = isContentSchema ? contentProperty?.parent : undefined;

    return { schema: node, declaration: mediaOwner ?? schemaOwner };
  }

  const directSchema = findNodeAtLocation(node, ['schema']);

  if (directSchema) {
    return { schema: directSchema, declaration: node };
  }

  const firstMedia = findNodeAtLocation(node, ['content'])?.children?.[0]?.children?.[1];
  const mediaSchema = firstMedia && findNodeAtLocation(firstMedia, ['schema']);

  return { schema: mediaSchema, declaration: node };
}

function hasDifferentSource(
  source: TransitiveNode['source'], variant: TransitiveNode['source'],
): boolean {
  return variant.sourceFileId !== source.sourceFileId
    || variant.jsonPath.length !== source.jsonPath.length
    || source.jsonPath.some((key, index) => key !== variant.jsonPath[index]);
}

export function parameterGroupSchema(
  group: StructureTransitiveNode,
  reference: (path: string[]) => string,
): AnySchemaObject {
  const parameters = Object.entries(group.properties ?? {}).map(([name, parameter]) => (
    mapParameterToProperty(name, parameter)
  ));
  const properties = Object.fromEntries(parameters.map(({ name, schema }) => (
    [name, schema]
  )));

  const required = parameters.flatMap(({ name, required: isRequired }) => (
    isRequired ? [name] : []
  ));

  function schemaReference(schema?: Node): AnySchemaObject {
    return schema ? { $ref: reference(getNodePath(schema).map(String)) } : {};
  }

  function mapParameterToProperty(name: string, parameter: TransitiveNode): {
    name: string;
    schema: AnySchemaObject;
    required: boolean;
  } {
    const { source } = parameter;

    const headerNode = findNodeAtLocation(group.source.node, [name])
      ?? findNodeAtLocation(group.source.node, ['requestBody', 'headers', name]);

    const { schema: schemaNode, declaration } = getSchemaAndDeclaration(
      source, headerNode,
    );
    const original = schemaReference(schemaNode);

    // A merged header keeps the first definition's source. Preserve any alternatives.
    const alternatives = parameter.type === 'union'
      ? parameter.referredTransitiveNodes ?? []
      : [];

    const alternateSchemas = alternatives
      .filter(({ source: variant }) => hasDifferentSource(source, variant))
      .map(({ source: variant }) => (
        schemaReference(getSchemaAndDeclaration(variant, headerNode).schema)
      ));

    const schema = alternateSchemas.length
      ? { anyOf: [original, ...alternateSchemas] }
      : original;

    const isRequired = parameter.isRequired
      ?? (findNodeAtLocation(declaration, ['required'])?.value === true);

    return { name, required: isRequired, schema };
  }

  return {
    type: 'object', properties, ...(required.length > 0 && { required }),
  };
}

import { isHasPropertyAccess } from '@codegena/oas3-core/json-schema';
import type { Logger } from '@codegena/oas3-core/logger';
import { isOas3DocumentForConversion } from '@codegena/oas3-core/oas3';
import type { PropertyWrappingLogic } from '@codegena/oas3-core/transitive-node';
import type { Node } from 'jsonc-parser';

import type { ActiveJsoncTree } from '../../active-jsonc-tree';

const reportedAnnotations = new WeakMap<Node, Set<string>>();

type AccessContext = 'parameters' | 'requests' | 'responses' | 'response headers';

export function shouldOmitOas3Property(
  tree: ActiveJsoncTree,
  logger: Logger,
  path: string[],
  context = getAccessContext(tree, path),
): boolean {
  if (!context) {
    return false;
  }

  const schema = tree.getData(path);
  const hasReadOnly = isHasPropertyAccess(schema, 'readOnly') && schema.readOnly;
  const hasWriteOnly = isHasPropertyAccess(schema, 'writeOnly') && schema.writeOnly;

  const isInput = context === 'parameters' || context === 'requests';
  const isOmitted = isInput ? hasReadOnly : hasWriteOnly;
  const isRedundant = isInput ? hasWriteOnly : hasReadOnly;

  if (isOmitted) {
    const keyword = isInput ? 'readOnly' : 'writeOnly';

    warnAccessAnnotation(tree, logger, path, keyword,
      `Omitted property marked "${keyword}" in OpenAPI ${context}.`);
  }

  if (isRedundant) {
    const keyword = isInput ? 'writeOnly' : 'readOnly';

    warnAccessAnnotation(tree, logger, path, keyword,
      `Ignored redundant "${keyword}" annotation in OpenAPI ${context}.`);
  }

  return isOmitted;
}

export function getAccessContext(
  tree: ActiveJsoncTree,
  path: string[],
): AccessContext | undefined {
  const context = getAnnotationContext(path);

  return context && isOas3DocumentForConversion(tree.getData([]))
    ? context
    : undefined;
}

function getAnnotationContext(path: string[]): AccessContext | undefined {
  const [root, component, operation] = path;
  const isComponent = root === 'components';

  if (root !== 'paths' && !isComponent) {
    return undefined;
  }

  const sectionIndex = operation === 'additionalOperations' ? 4 : 3;
  const section = isComponent ? component : path[sectionIndex];

  if (section === 'parameters' || (root === 'paths' && operation === 'parameters')) {
    return 'parameters';
  }

  if (section === (isComponent ? 'requestBodies' : 'requestBody')) {
    return 'requests';
  }

  if (section === 'responses') {
    const member = path[isComponent ? 3 : sectionIndex + 2];

    return member === 'headers' ? 'response headers' : 'responses';
  }

  return undefined;
}

function warnAccessAnnotation(
  tree: ActiveJsoncTree,
  logger: Logger,
  path: string[],
  keyword: PropertyWrappingLogic,
  message: string,
): void {
  const annotationPath = [...path, keyword];
  const node = tree.getNode(annotationPath);
  const reported = reportedAnnotations.get(node) ?? new Set<string>();

  if (reported.has(message)) {
    return;
  }

  reported.add(message);
  reportedAnnotations.set(node, reported);

  logger.warn(
    { node, path: annotationPath },
    `${message} Access annotations are meaningful on reusable models only.`,
  );
}

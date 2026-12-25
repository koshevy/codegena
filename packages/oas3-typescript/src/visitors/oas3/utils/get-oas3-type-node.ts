import type {
  PropertyWrappingLogic,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import { factory, SyntaxKind, type TypeNode } from 'typescript';

import { withPropertyWrapping } from './with-property-wrapping';
import { extractTransitiveNodeIdentifier } from '../../../ast-utils';
import type { VisitorFnProps } from '../../../typescript-parser-visitor-fn';

export function getOas3TypeNode(
  node: TransitiveNode | undefined,
  getAnotherByTransitiveNode: VisitorFnProps['getAnotherByTransitiveNode'],
  owner: TransitiveNode,
  mode?: PropertyWrappingLogic,
): TypeNode {
  if (!node) {
    return factory.createKeywordTypeNode(SyntaxKind.UnknownKeyword);
  }

  const target = mode ? withPropertyWrapping(node, mode) : node;
  const result = getAnotherByTransitiveNode(target);

  return extractTransitiveNodeIdentifier(target, result, owner);
}

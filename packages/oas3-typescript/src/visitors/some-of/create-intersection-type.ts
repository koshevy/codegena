import type {
  IntersectionTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import { factory, type TypeNode } from 'typescript';

import { getCombinedMemberType } from './get-combined-member-type';
import {
  createFallbackType,
  deduplicateIdenticalTypeMembers,
} from '../../ast-utils';
import type { VisitorFnProps } from '../../typescript-parser-visitor-fn';

export function createIntersectionType(
  transitiveNode: IntersectionTransitiveNode,
  getAnotherByTransitiveNode: VisitorFnProps['getAnotherByTransitiveNode'],
  renderMember?: (part: TransitiveNode) => TypeNode | undefined,
): TypeNode {
  function getMemberType(part: TransitiveNode): TypeNode {
    return renderMember?.(part) ?? getCombinedMemberType({
      getAnotherByTransitiveNode,
      part,
      transitiveNode,
    });
  }

  const memberTypes = transitiveNode.referredTransitiveNodes?.map((part) => (
    getMemberType(part)
  )) ?? [];

  if (transitiveNode.mixin) {
    memberTypes.unshift(getMemberType(transitiveNode.mixin));
  }

  const uniqueMemberTypes = deduplicateIdenticalTypeMembers(memberTypes);

  if (!uniqueMemberTypes.length) {
    return createFallbackType();
  }

  if (uniqueMemberTypes.length === 1) {
    return uniqueMemberTypes[0];
  }

  return factory.createIntersectionTypeNode(uniqueMemberTypes);
}

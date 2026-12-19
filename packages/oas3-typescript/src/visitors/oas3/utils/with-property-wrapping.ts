import type {
  PropertyWrappingLogic,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import { hasStructurePropertyAccess } from '@codegena/oas3-core/transitive-utils';

import {
  getOmittedPropertyNames,
  resolvePropertyProjectionTarget,
} from '../../structure';

export function withPropertyWrapping(
  node: TransitiveNode,
  mode: PropertyWrappingLogic,
): TransitiveNode {
  const target = resolvePropertyProjectionTarget(node);

  const isInline = (target === node || (node.type === 'reference' && !!node.mixin))
    && node.isInline;

  if (target.type === 'structure' && hasStructurePropertyAccess(target, mode)) {
    return { ...target, isInline, applyingWrappingLogic: mode };
  }

  if (target.type === 'intersection') {
    const projectedPropertyNames = getOmittedPropertyNames(target, mode);

    if (projectedPropertyNames.length) {
      return { ...target, isInline, applyingWrappingLogic: mode, projectedPropertyNames };
    }
  }

  return node;
}

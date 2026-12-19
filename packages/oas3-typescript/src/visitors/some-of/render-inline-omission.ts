import type {
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import { collectStructureProperties } from '@codegena/oas3-core/transitive-utils';
import { factory, isTypeNode, type TypeNode } from 'typescript';

import { getCombinedMemberType } from './get-combined-member-type';
import { extractTransitiveNodeIdentifier } from '../../ast-utils';
import type { VisitorFnProps } from '../../typescript-parser-visitor-fn';
import { resolvePropertyProjectionTarget } from '../structure/create-property-omission';
import {
  createUltimateObjectTypeDeclaration,
} from '../structure/create-ultimate-object-type-declaration';
import {
  isEmptyStructure,
  omitStructureProperties,
} from '../structure/omit-inline-properties';

interface InlineProjectionProps extends Pick<
  VisitorFnProps,
  'getAnotherByTransitiveNode' | 'logger' | 'microContext'
> {
  name: string;
  transitiveNode: TransitiveNode;
}

export function renderInlineOmission(
  part: TransitiveNode,
  props: InlineProjectionProps & { omitted: ReadonlySet<string> },
): TypeNode | undefined {
  if (!props.omitted.size) {
    return undefined;
  }

  const parts = getProjectedParts(part, props.omitted);

  return parts ? renderProjectedParts(parts, props) : undefined;
}

export function renderInlineStructureProjection(
  original: StructureTransitiveNode,
  filtered: StructureTransitiveNode,
  props: InlineProjectionProps,
): TypeNode | undefined {
  if (filtered === original || !original.referredTransitiveNodes?.length) {
    return undefined;
  }

  const parts = keepUnchangedBases(original, filtered);
  const [first] = parts;

  return first && (parts.length > 1 || isNamedBase(first))
    ? renderProjectedParts(parts, props)
    : undefined;
}

function renderProjectedParts(
  parts: TransitiveNode[],
  props: InlineProjectionProps,
): TypeNode {
  if (!parts.length) {
    return factory.createTypeLiteralNode([]);
  }

  const members = parts.map((item) => renderInlineMember(item, props));

  return members.length === 1
    ? members[0]
    : factory.createIntersectionTypeNode(members);
}

interface FinishIntersection {
  part: TransitiveNode;
  start: number;
  revision: number;
}

function getProjectedParts(
  root: TransitiveNode,
  omitted: ReadonlySet<string>,
): TransitiveNode[] | undefined {
  const pending: Array<TransitiveNode | FinishIntersection> = [root];
  const changedMembers = new Map<TransitiveNode, boolean>();
  const parts: TransitiveNode[] = [];
  let revision = 0;
  let hasOmission = false;

  while (pending.length > 0) {
    const step = pending.pop();

    if (!step) {
      continue;
    }

    if ('part' in step) {
      // Keep the original member when its entire subtree survived the projection.
      if (step.revision === revision) {
        parts.length = step.start;
        parts.push(step.part);
        changedMembers.set(step.part, false);
      }

      continue;
    }

    const wasChanged = changedMembers.get(step);

    if (wasChanged !== undefined) {
      // An active or changed member cannot be retained through another branch.
      revision += Number(wasChanged);
      continue;
    }

    changedMembers.set(step, true);

    const target = resolvePropertyProjectionTarget(step);

    const isProjectableIntersection = target.type === 'intersection'
      && !target.not?.length && !target.isNever;

    if (isProjectableIntersection) {
      pending.push(
        { part: step, start: parts.length, revision },
        ...(target.referredTransitiveNodes ?? []).toReversed(),
        ...(target.mixin ? [target.mixin] : []),
      );
    }
    else if (target.type === 'structure') {
      const filtered = omitStructureProperties(
        target,
        (name) => omitted.has(name),
      );

      if (filtered === target) {
        parts.push(step);
        changedMembers.set(step, false);
      }
      else {
        revision++;
        hasOmission = true;
        parts.push(...keepUnchangedBases(target, filtered));
      }
    }
    else {
      parts.push(step);
      changedMembers.set(step, false);
    }
  }

  return hasOmission ? parts : undefined;
}

function keepUnchangedBases(
  original: StructureTransitiveNode,
  filtered: StructureTransitiveNode,
): TransitiveNode[] {
  const own = { ...filtered, isInline: true };

  if (!original.referredTransitiveNodes?.length) {
    return isEmptyStructure(own) ? [] : [own];
  }

  const pending = original.referredTransitiveNodes.toReversed();
  const visited = new Set<TransitiveNode>();
  const remaining = new Map(Object.entries(filtered.properties ?? {}));
  const bases: TransitiveNode[] = [];

  while (pending.length > 0) {
    const base = pending.pop();

    if (!base || visited.has(base)) {
      continue;
    }

    visited.add(base);

    const target = resolvePropertyProjectionTarget(base);

    if (isNamedBase(base)) {
      const properties = [...collectStructureProperties([target])];

      const canKeepBase = properties.length > 0
        && properties.every(([name, property]) => remaining.get(name) === property);

      if (canKeepBase) {
        for (const [name] of properties) {
          remaining.delete(name);
        }

        bases.push(base);
        continue;
      }
    }

    if (target.type === 'intersection' || target.type === 'structure') {
      pending.push(...(target.referredTransitiveNodes ?? []).toReversed());
    }
  }

  if (bases.length) {
    own.properties = Object.fromEntries(remaining);
  }

  return isEmptyStructure(own) ? bases : [own, ...bases];
}

function isNamedBase(part: TransitiveNode): boolean {
  if (part.type === 'reference') {
    return !part.mixin && !!(part.ref.name || part.ref.suggestedName);
  }

  return !part.isInline && !!(part.name || part.suggestedName);
}

function renderInlineMember(
  part: TransitiveNode,
  props: InlineProjectionProps,
): TypeNode {
  if (part.type !== 'reference' && isNamedBase(part)) {
    const result = props.getAnotherByTransitiveNode(part);

    return extractTransitiveNodeIdentifier(part, result, props.transitiveNode);
  }

  if (part.type !== 'structure') {
    return getCombinedMemberType({ ...props, part });
  }

  const ast = createUltimateObjectTypeDeclaration({
    ...props,
    transitiveNode: { ...part, isInline: true },
  });

  return isTypeNode(ast) ? ast : getCombinedMemberType({ ...props, part });
}

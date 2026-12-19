import kebabCase from 'lodash/kebabCase';

import { createPropertyOmission } from './create-property-omission';
import {
  createUltimateObjectTypeDeclaration,
} from './create-ultimate-object-type-declaration';
import { omitInlineProperties } from './omit-inline-properties';
import { createAstToString } from '../../ast-utils';
import { createTypeIdentifierName } from '../../misc-utils';
import { programmingLanguageInfo } from '../../programming-language-info';
import type {
  TypescriptParserVisitorFn,
} from '../../typescript-parser-visitor-fn';
import { renderInlineStructureProjection } from '../some-of/render-inline-omission';

export const visitorStructure: TypescriptParserVisitorFn = ({
  getAnotherByTransitiveNode,
  logger,
  microContext,
  suggestedName,
  transitiveNode,
}) => {
  if (transitiveNode.type !== 'structure') {
    return null;
  }

  const wrapped = createPropertyOmission(transitiveNode, {
    getAnotherByTransitiveNode,
    logger,
  });

  if (wrapped) {
    return wrapped;
  }

  const structure = omitInlineProperties(transitiveNode);

  const name = createTypeIdentifierName({
    name: transitiveNode.name,
    suggestedName: suggestedName ?? transitiveNode.suggestedName,
    fallbackNameAspect: 'ObjectType',
    logger,
    reserveName: !transitiveNode.isInline,
  });

  const declarationProps = {
    getAnotherByTransitiveNode,
    logger,
    microContext,
    name,
    transitiveNode: structure,
  };

  const ast = renderInlineStructureProjection(transitiveNode, structure, declarationProps)
    ?? createUltimateObjectTypeDeclaration(declarationProps);

  const relativeFilePath = `${kebabCase(name)}.ts`;
  const toString = createAstToString(ast, relativeFilePath);

  return {
    ...programmingLanguageInfo,
    ast,
    getAnotherByTransitiveNode,
    relativeFilePath,
    transitiveNode,
    toString,
  };
};

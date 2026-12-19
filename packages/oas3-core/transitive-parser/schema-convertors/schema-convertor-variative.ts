import {
  isHasCombinedVariants,
  isVariativeSchema,
} from '@codegena/oas3-core/json-schema';
import { isNullableOas3Schema, isOas3Version } from '@codegena/oas3-core/oas3';
import type {
  TransitiveNode,
  UnionTransitiveNode,
} from '@codegena/oas3-core/transitive-node';

import {
  SchemaConvertorAbstract,
  type SchemaConvertorConstructor,
  type UnknownOptions,
} from '../schema-convertor';
import { SchemaConvertorArray } from './schema-convertor-array';
import { SchemaConvertorBoolean } from './schema-convertor-boolean';
import { SchemaConvertorNull } from './schema-convertor-null';
import { SchemaConvertorNumber } from './schema-convertor-number';
import { SchemaConvertorString } from './schema-convertor-string';
import { SchemaConvertorStructure } from './schema-convertor-structure';

export type SchemaConvertorVariativeOptions = UnknownOptions;

const defaultOptions: SchemaConvertorVariativeOptions = {};

const nestedConvertors: SchemaConvertorConstructor[] = [
  SchemaConvertorArray,
  SchemaConvertorBoolean,
  SchemaConvertorNumber,
  SchemaConvertorNull,
  SchemaConvertorString,
  SchemaConvertorStructure,
];

export class SchemaConvertorVariative extends SchemaConvertorAbstract<
  SchemaConvertorVariativeOptions
> {
  convert(): UnionTransitiveNode | null {
    const schema = this.getDataAs('object');
    const hasNullableBranch = isNullableOas3Schema(schema)
      && this.supportsNullable();

    if (!hasNullableBranch && !isVariativeSchema(schema)) {
      return null;
    }

    const source = this.source;
    const union: UnionTransitiveNode = {
      isVariativeSchema: true,
      mixin: null,
      // A composed schema can share this source path and the union node type.
      ...(hasNullableBranch && { options: { transitiveNodeCacheKey: 'nullable' } }),
      source,
      type: 'union',
    };

    const shouldCacheWhileConverting = hasNullableBranch
      && !isHasCombinedVariants(schema)
      && !this.schemaMixin
      && !this.alreadyProcessedSchemas.has(source.node);

    if (shouldCacheWhileConverting) {
      this.alreadyProcessedSchemas.set(source.node, union);
    }

    try {
      return this.convertVariants(union, hasNullableBranch);
    }
    finally {
      if (shouldCacheWhileConverting) {
        this.alreadyProcessedSchemas.delete(source.node);
      }
    }
  }

  getDefaultOptions(): SchemaConvertorVariativeOptions {
    return defaultOptions;
  }

  registerHook(): SchemaConvertorAbstract {
    return this;
  }

  private supportsNullable(): boolean {
    const version = this.jsoncTree.getData(['openapi']);

    if (version !== undefined) {
      return isOas3Version(version) && version.startsWith('3.0.');
    }

    // A standalone schema can be an OpenAPI fragment without a dialect field.
    return this.jsoncTree.getData(['$schema']) === undefined;
  }

  private convertVariants(
    union: UnionTransitiveNode,
    hasNullableBranch: boolean,
  ): UnionTransitiveNode | null {
    const referredTransitiveNodes = nestedConvertors
      .map((Convertor) => this.convertVariativeSchema(Convertor))
      .filter((transitiveNode): transitiveNode is TransitiveNode => (
        !!transitiveNode
      ));

    if (!referredTransitiveNodes.length) {
      return null;
    }

    if (hasNullableBranch) {
      referredTransitiveNodes.unshift({
        scalarType: 'null',
        source: union.source,
        type: 'scalar',
      });
    }

    union.referredTransitiveNodes = referredTransitiveNodes;
    referredTransitiveNodes.forEach((transitiveNode) => {
      transitiveNode.referredBy = [...transitiveNode.referredBy ?? [], union];
    });

    return union;
  }

  private convertVariativeSchema(
    Convertor: SchemaConvertorConstructor,
  ): TransitiveNode | null {
    const convertor = new Convertor(this.props);

    return convertor
      .registerHook(this.props.schemaConvertorHooks)
      .convert();
  }
}

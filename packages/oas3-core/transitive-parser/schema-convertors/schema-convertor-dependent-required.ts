import {
  isHasDependentRequired,
  isSchemaObject,
} from '@codegena/oas3-core/json-schema';
import type { Node } from 'jsonc-parser';

import {
  canShareDependencyVariants,
  type Dependency,
} from './can-share-dependency-variants';
import { createDependencyPart } from './create-dependency-part';
import { getUnconditionalDependencies } from './get-unconditional-dependencies';
import type {
  StructureTransitiveNode,
  TransitiveNode,
  UnionTransitiveNode,
} from '../../transitive-node';
import { dependentRequiredConstraintOption } from '../../transitive-utils';
import {
  SchemaConvertorAbstract,
  type SchemaConvertorHooks,
  type UnknownOptions,
} from '../schema-convertor';

export type SchemaConvertorDependentRequiredOptions = UnknownOptions;

const defaultOptions: SchemaConvertorDependentRequiredOptions = {};

export class SchemaConvertorDependentRequired extends SchemaConvertorAbstract<
  SchemaConvertorDependentRequiredOptions
> {
  private static cachedTransitiveNodes = new WeakMap<Node, UnionTransitiveNode>();

  convert(): StructureTransitiveNode | UnionTransitiveNode | null {
    const schema = this.getDataAs('object');
    const dependentRequired = this.jsoncTree.getData([
      ...this.path,
      'dependentRequired',
    ]);

    if (dependentRequired === undefined) {
      return null;
    }

    if (!isSchemaObject(schema, true)
      || !isHasDependentRequired(schema)
    ) {
      this.logger.warn(
        { node: this.source.node },
        [
          'Ignored dependentRequired:',
          'expected an object schema and a record of string arrays.',
        ].join(' '),
      );

      return null;
    }

    const cachedItem = SchemaConvertorDependentRequired.cachedTransitiveNodes.get(
      this.source.node,
    );

    if (cachedItem) {
      return cachedItem;
    }

    const union: UnionTransitiveNode = {
      mixin: null,
      options: { [dependentRequiredConstraintOption]: true },
      referredTransitiveNodes: [],
      source: this.source,
      type: 'union',
    };

    SchemaConvertorDependentRequired.cachedTransitiveNodes.set(this.source.node, union);

    const original = this.processNestedSchema({
      absPath: this.path,
      extendedPart: {
        isExcludedFromResult: true,
        referredTransitiveNodes: this.props.referredTransitiveNodes,
      },
      skipCaching: true,
      skipConvertors: [
        ...this.props.skipConvertors ?? [],
        SchemaConvertorDependentRequired,
      ],
    });

    if (original?.type !== 'structure') {
      SchemaConvertorDependentRequired.cachedTransitiveNodes.delete(this.source.node);
      this.logger.warn(
        { node: this.source.node },
        'Ignored dependentRequired: nested conversion did not produce a structure.',
      );

      return null;
    }

    const required = getUnconditionalDependencies(original, schema.dependentRequired);

    if (required.length) {
      this.applyRequiredProperties(original, required);
    }

    const dependencies = Object.entries(schema.dependentRequired).filter(([
      key,
      names,
    ]) => (
      !original.properties?.[key]?.isRequired
      && names.some((name) => !original.properties?.[name]?.isRequired)
    ));

    if (!dependencies.length) {
      SchemaConvertorDependentRequired.cachedTransitiveNodes.delete(this.source.node);
      delete original.isExcludedFromResult;
      if (!required.length) {
        this.logger.warn(
          { node: this.source.node },
          [
            'Ignored dependentRequired: no applicable dependency variants;',
            'kept original structure.',
          ].join(' '),
        );
      }

      return original;
    }

    if (canShareDependencyVariants(original, dependencies)) {
      union.referredTransitiveNodes = [
        this.createVariantWithout(original, dependencies.map(([key]) => key), union),
        ...dependencies.map(([key, names]) => (
          this.createVariant(original, [key, ...names], union)
        )),
      ];

      return union;
    }

    this.mixDependencies(original, dependencies, union);

    return union;
  }

  getDefaultOptions(): SchemaConvertorDependentRequiredOptions {
    return defaultOptions;
  }

  registerHook(hooks: SchemaConvertorHooks): SchemaConvertorAbstract {
    hooks.onTransactionComplete(() => {
      SchemaConvertorDependentRequired.cachedTransitiveNodes = new WeakMap();
    });

    return this;
  }

  /**
   * Intersects the original structure with one small union per dependency. Unlike a
   * variant for every combination, its size grows linearly.
   */
  private mixDependencies(
    original: StructureTransitiveNode,
    dependencies: Dependency[],
    union: UnionTransitiveNode,
  ): void {
    const lastIndex = dependencies.length - 1;

    dependencies.reduce<TransitiveNode>((mixin, [key, required], index) => {
      const target: UnionTransitiveNode = index === lastIndex
        ? union
        : {
            isExcludedFromResult: true,
            isInline: true,
            mixin: null,
            options: {
              ...union.options,
              transitiveNodeCacheKey: `dependentRequired:mixin:${JSON.stringify(key)}`,
            },
            source: this.source,
            type: 'union',
          };

      const names = [key, ...required];

      target.mixin = mixin;
      target.referredTransitiveNodes = [
        this.createVariantWithout(
          createDependencyPart(original, [key]),
          [key],
          target,
        ),
        this.createVariant(createDependencyPart(original, names), names, target),
      ];

      return target;
    }, this.createVariant(original, [], union));
  }

  /**
   * Forbids the properties that require others. Each of them has its own variant, so
   * only this one may leave their dependencies out.
   */
  private createVariantWithout(
    original: StructureTransitiveNode,
    forbidden: string[],
    union: UnionTransitiveNode,
  ): StructureTransitiveNode {
    const variant = this.createVariant(original, [], union);

    variant.options = {
      ...variant.options,
      transitiveNodeCacheKey: `dependentRequired:without:${JSON.stringify(forbidden)}`,
    };
    variant.properties = {
      ...variant.properties,
      ...Object.fromEntries(forbidden.map((name) => [
        name,
        this.createUnknownTransitiveNode({
          associatedPropertyName: name,
          isNever: true,
          isRequired: false,
          nestedBy: [variant],
          source: original.properties?.[name]?.source ?? this.source,
        }),
      ])),
    };
    variant.nestedTransitiveNodes = [
      ...Object.values(variant.properties),
      ...(variant.propertyPatterns ?? []).map(([, property]) => property),
    ];

    return variant;
  }

  private createVariant(
    original: StructureTransitiveNode,
    required: string[],
    union: UnionTransitiveNode,
  ): StructureTransitiveNode {
    const variant: StructureTransitiveNode = {
      ...original,
      isExcludedFromResult: true,
      isInline: true,
      options: {
        ...original.options,
        transitiveNodeCacheKey: `dependentRequired:${JSON.stringify(required)}`,
      },
      referredBy: [union],
    };

    this.applyRequiredProperties(variant, required);

    return variant;
  }

  private applyRequiredProperties(
    target: StructureTransitiveNode,
    required: string[],
  ): void {
    const originalProperties = new Map<string, TransitiveNode>(
      Object.entries(target.properties ?? {}).map(([name, property]) => [
        name,
        { ...property, nestedBy: [target] },
      ]),
    );

    const properties = required.reduce((result, name) => {
      const property = result.get(name);

      if (property) {
        result.set(name, { ...property, isRequired: true });

        return result;
      }

      this.logger.warn(
        { node: this.source.node },
        `Missing dependentRequired property "${name}" was processed as \`unknown\`.`,
      );
      result.set(name, this.createUnknownTransitiveNode({
        associatedPropertyName: name,
        isRequired: true,
        nestedBy: [target],
        source: this.source,
      }));

      return result;
    }, originalProperties);

    target.options = { ...target.options, [dependentRequiredConstraintOption]: true };
    target.properties = Object.fromEntries(properties);
    target.propertyPatterns = target.propertyPatterns?.map(([pattern, property]) => [
      pattern,
      { ...property, nestedBy: [target] },
    ]);
    target.nestedTransitiveNodes = [
      ...properties.values(),
      ...(target.propertyPatterns ?? []).map(([, property]) => property),
    ];
  }
}

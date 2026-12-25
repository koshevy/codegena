/* eslint-disable max-lines */
import {
  isHasPatternProperties,
  isSchemaObject,
} from '@codegena/oas3-core/json-schema';
import type {
  TransitiveNode,
  StructureTransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import type { Node } from 'jsonc-parser';
import isEmpty from 'lodash/isEmpty';

import {
  collectStructureProperties,
  getStructurePropertyFlags,
  inheritPropertyAccess,
} from '../../transitive-utils';
import type { ActiveJsoncTree } from '../active-jsonc-tree';
import { JsonParseError } from '../json-parse-error';
import { isReconstructedObjectJsoncValue } from '../reconstruct-jsonc-value';
import {
  SchemaConvertorAbstract,
  type UnknownOptions,
} from '../schema-convertor';
import { getNodeErrorText } from '../utils';
import { createSafeRegExp } from './create-safe-regexp';
import { getAccessContext, shouldOmitOas3Property } from './oas3-utils';
import { appendPropertyAccessDescription } from './schema-convertor-schema-annotation';

export interface SchemaConvertorStructureOptions extends UnknownOptions {
  /**
   * Adds missed properties from `required` to the properties list
   * as `unknown`. By default is `true`.
   */
  enrichPropertiesWithMissedRequired?: boolean;
}

const defaultOptions: SchemaConvertorStructureOptions = {
  enrichPropertiesWithMissedRequired: true,
};

export class SchemaConvertorStructure
  extends SchemaConvertorAbstract<SchemaConvertorStructureOptions> {
  /**
   * Keeps recursive references attached to the structure being populated.
   */
  private static readonly activeNodes = new WeakMap<
    Node,
    StructureTransitiveNode
  >();

  convert(): StructureTransitiveNode | null {
    const schema = this.getDataAs('object');

    if (!isSchemaObject(schema, true)) {
      return null;
    }

    const mergedSchema = this.mergeSchemaWithMixin(schema);
    const canCache = !this.schemaMixin;

    const cachedNode = canCache
      ? SchemaConvertorStructure.activeNodes.get(this.source.node)
      : undefined;

    if (cachedNode) {
      return cachedNode;
    }

    if (!isReconstructedObjectJsoncValue(this.source)) {
      throw new JsonParseError(
        [
          'Expected a source to be an instance of the ReconstructedObjectJsoncValue.',
          'It may mean an internal error. Please, send bug report!',
        ].join('\n'),
        this.source.getOriginalFileContent(),
        this.source.node,
        {
          logger: this.logger,
          sourceFileId: this.source.sourceFileId,
        },
      );
    }

    this.warnPropertiesAreIgnoredInSchema({
      properties: ['maxProperties', 'minProperties'],
    });

    const resultMutable: StructureTransitiveNode = {
      source: this.source,
      type: 'structure',
    };

    if (canCache) {
      SchemaConvertorStructure.activeNodes.set(this.source.node, resultMutable);
    }

    try {
      this.populateStructureNode(resultMutable, mergedSchema);
    }
    finally {
      if (canCache) {
        SchemaConvertorStructure.activeNodes.delete(this.source.node);
      }
    }

    return resultMutable;
  }

  getDefaultOptions(): SchemaConvertorStructureOptions {
    return defaultOptions;
  }

  registerHook(): SchemaConvertorAbstract {
    return this;
  }

  private populateStructureNode(
    resultMutable: StructureTransitiveNode,
    mergedSchema: Record<string, unknown>,
  ): void {
    resultMutable.properties = this.extractProperties(resultMutable, mergedSchema);

    const propertyNodes = Object.values(resultMutable.properties ?? {});

    markPropertyAccess(resultMutable, propertyNodes);

    const bases = this.props.referredTransitiveNodes;

    if (bases?.length) {
      // A child may extend a parent whose properties are still being converted.
      this.props.schemaConvertorHooks.onTransactionComplete(() => {
        applyInheritedAccess(resultMutable, bases, this.jsoncTree);
      });
    }

    resultMutable.propertyPatterns = this.extractPropertyPatterns(resultMutable);
    resultMutable.defaultKeyPattern = this.extractDefaultKeyPattern(resultMutable);
    // must be extracted last because extractAdditionalProperties
    // depends on result of propertyPatterns and defaultKeyPattern
    resultMutable.additionalProperties = this.extractAdditionalProperties(resultMutable);

    if (resultMutable.properties) {
      resultMutable.nestedTransitiveNodes = propertyNodes;
    }

    if (resultMutable.propertyPatterns) {
      resultMutable.nestedTransitiveNodes = [
        ...(resultMutable.nestedTransitiveNodes ?? []),
        ...resultMutable.propertyPatterns.map(([, transitiveNode]) => transitiveNode),
      ];
    }

    if (resultMutable.defaultKeyPattern === undefined) {
      delete resultMutable.defaultKeyPattern;
    }

    if (resultMutable.properties === undefined) {
      delete resultMutable.properties;
    }

    if (resultMutable.propertyPatterns === undefined) {
      delete resultMutable.propertyPatterns;
    }
  }

  /**
   * Should be called AFTER {@link extractPropertyPatterns} because
   * patterns mean need to forcedly change ability to have additional
   * properties to `true`.
   */
  private extractAdditionalProperties(
    parentTransitiveNode: StructureTransitiveNode,
  ): TransitiveNode | false | undefined {
    const additionalProperties = this.getDataAs(
      ['object', 'boolean'],
      ['additionalProperties'],
    );

    const unknownTransitiveNodeTemplate = this.createUnknownTransitiveNode({
      isRequired: false,
      nestedBy: [parentTransitiveNode],
      source: this.source,
    });

    if (additionalProperties !== undefined) {
      this.warnPropertiesAreIgnoredInSchema({
        messageHint: 'Ignored in prefer of additionalProperties.',
        properties: [
          'unevaluatedProperties',
        ],
      });
    }

    if (typeof additionalProperties === 'object'
      && additionalProperties !== null
    ) {
      const nestedSchema = this.processNestedSchema({
        absPath: [...this.path, 'additionalProperties'],
        extendedPart: {
          nestedBy: [parentTransitiveNode],
          isExcludedFromResult: true,
          // todo: describe cases isInline is false!
          //       $ref and other cases
          isInline: true,
        },
      });

      return nestedSchema
        ? nestedSchema
        : unknownTransitiveNodeTemplate;
    }

    let booleanValue: boolean | undefined;
    const hasDefaultKeyPattern = !!parentTransitiveNode.defaultKeyPattern;

    const unevaluatedProperties = this.getDataAs(
      'boolean',
      ['unevaluatedProperties'],
    );

    if (typeof additionalProperties === 'boolean') {
      booleanValue = additionalProperties;
    }
    else if (typeof unevaluatedProperties === 'boolean') {
      booleanValue = unevaluatedProperties;
    }

    if (hasDefaultKeyPattern && !booleanValue) {
      this.logger.warn(
        { node: this.source.node },
        [
          'Schema forcedly marked as having additional properties.',
          'Because the schema has parsed property patterns.',
          getNodeErrorText(
            this.source.getOriginalFileContent(),
            this.source.node,
            this.source.sourceFileId,
          ),
        ].join('\n'),
      );
    }

    if (hasDefaultKeyPattern || booleanValue) {
      return unknownTransitiveNodeTemplate;
    }

    return booleanValue === false ? false : undefined;
  }

  private extractProperties(
    parentTransitiveNode: StructureTransitiveNode,
    schema: Record<string, unknown>,
  ): Record<string, TransitiveNode> | undefined {
    const propertySchemas = this.getDataAs('object', ['properties']);
    const propertyNames = Object.keys(propertySchemas ?? {});

    const context = this.props.headerContext
      ?? getAccessContext(this.jsoncTree, this.path);

    const omitted = new Set<string>();

    if (context) {
      for (const name of propertyNames) {
        const propertyPath = [...this.path, 'properties', name];

        if (shouldOmitOas3Property(this.jsoncTree, this.logger, propertyPath, context)) {
          omitted.add(name);
        }
      }
    }

    if (omitted.size) {
      parentTransitiveNode.omittedPropertyNames = [...omitted];
    }

    const missedPropertiesFromRequired = this.extractMissedPropertiesFromRequired(
      parentTransitiveNode,
      schema,
      omitted,
    );

    const explicitProperties = Object.fromEntries(propertyNames
      .filter((name) => !omitted.has(name))
      .map((name) => [
        name,
        this.processProperty(
          parentTransitiveNode,
          name,
          !!missedPropertiesFromRequired?.[name],
        ),
      ]));

    const combinedProperties = {
      ...this.options?.enrichPropertiesWithMissedRequired && missedPropertiesFromRequired,
      ...explicitProperties,
    };

    if (isEmpty(explicitProperties)
      && !omitted.size
      && !this.options?.enrichPropertiesWithMissedRequired
    ) {
      this.warnPropertiesAreIgnoredInSchema({
        messageHint: [
          'Ignored because there are no `properties`.',
          'Use `enrichPropertiesWithMissedRequired`',
          'to add missed properties as `unknown`.',
        ].join(' '),
        properties: [
          'required',
        ],
      });
    }

    return isEmpty(combinedProperties) && !omitted.size
      ? undefined
      : combinedProperties;
  }

  private processProperty(
    parent: StructureTransitiveNode,
    name: string,
    isRequired: boolean,
  ): TransitiveNode {
    const path = [...this.path, 'properties', name];
    const source = this.jsoncTree.getReconstructedJsonc(path);
    const metadata = { associatedPropertyName: name, isRequired, nestedBy: [parent] };

    if (source.value === false) {
      return this.createUnknownTransitiveNode({ ...metadata, isNever: true, source });
    }

    const property = this.processNestedSchema({
      absPath: path,
      extendedPart: { ...metadata, isInline: true },
    });

    if (property) {
      appendPropertyAccessDescription(property, this.jsoncTree);

      return property;
    }

    this.logger.warn(
      { node: source.node },
      [
        'Property at "' + path.join('.') + '" was processed as `unknown`.',
        getNodeErrorText(
          source.getOriginalFileContent(),
          source.node,
          source.sourceFileId,
        ),
      ].join('\n'),
    );

    return this.createUnknownTransitiveNode({ ...metadata, source });
  }

  private extractMissedPropertiesFromRequired(
    parentTransitiveNode: StructureTransitiveNode,
    schema: Record<string, unknown>,
    omitted: ReadonlySet<string>,
  ): Record<string, TransitiveNode> | undefined {
    const requiredFromSchema = schema['required'];

    if (!Array.isArray(requiredFromSchema)) {
      return undefined;
    }

    const inheritedProperties = collectStructureProperties(
      this.props.referredTransitiveNodes ?? [],
    );

    const originalRequired = this.getDataAs('array', ['required']) ?? [];

    const requiredProperties = requiredFromSchema.reduce(
      (result, requiredPropertyName) => {
        if (typeof requiredPropertyName !== 'string'
          || omitted.has(requiredPropertyName)
        ) {
          return result;
        }

        const originalIndex = originalRequired.indexOf(requiredPropertyName);
        const source = originalIndex !== -1
          ? this.jsoncTree.getReconstructedJsonc([
              ...this.path,
              'required',
              String(originalIndex),
            ])
          : this.source;

        const referredProperty = inheritedProperties.get(
          requiredPropertyName,
        );

        result.set(requiredPropertyName, referredProperty
          ? {
              ...referredProperty,
              isRequired: true,
            }
          : this.createUnknownTransitiveNode({
              associatedPropertyName: requiredPropertyName,
              isRequired: true,
              nestedBy: [parentTransitiveNode],
              source,
            }));

        return result;
      },
      new Map<string, TransitiveNode>(),
    );

    return Object.fromEntries(requiredProperties);
  }

  private extractPropertyPatterns(
    parentTransitiveNode: StructureTransitiveNode,
  ): StructureTransitiveNode['propertyPatterns'] {
    let propertyPatterns: StructureTransitiveNode['propertyPatterns'];

    const rootSchema = this.getDataAs('object');

    const patternProperties = this.getDataAs(
      'object',
      ['patternProperties'],
    );

    const patternPropertiesPath = [...this.path, 'patternProperties'];

    if (patternProperties && isHasPatternProperties(rootSchema)) {
      propertyPatterns = Object.keys(
        rootSchema.patternProperties,
      ).reduce<
        [RegExp, TransitiveNode][]
      >((result, patternString) => {
        const nestedSchemaPath = [...patternPropertiesPath, patternString];

        const isForbidden = patternProperties[patternString] === false;

        let nestedSchema: TransitiveNode | null = isForbidden
          ? this.createUnknownTransitiveNode({
              associatedKeyPattern: patternString,
              isNever: true,
              isRequired: false,
              nestedBy: [parentTransitiveNode],
              source: this.jsoncTree.getReconstructedJsonc(nestedSchemaPath),
            })
          : this.processNestedSchema({
              absPath: nestedSchemaPath,
              extendedPart: {
                associatedKeyPattern: patternString,
                isExcludedFromResult: true,
                // todo: describe cases isInline is false!
                //       $ref and other cases
                isInline: true,
                nestedBy: [parentTransitiveNode],
              },
            });

        if (!nestedSchema) {
          const propertySource = this.jsoncTree.getReconstructedJsonc(nestedSchemaPath);
          const propertyNode = propertySource.node;

          nestedSchema = this.createUnknownTransitiveNode({
            associatedKeyPattern: patternString,
            isRequired: false,
            nestedBy: [parentTransitiveNode],
            source: propertySource,
          });

          this.logger.warn(
            { node: propertyNode },
            [
              `Property at ${nestedSchemaPath.join('.')} was processed as \`unknown\`.`,
              getNodeErrorText(
                propertySource.getOriginalFileContent(),
                propertyNode,
                propertySource.sourceFileId,
              ),
            ].join('\n'),
          );
        }

        const regexp = createSafeRegExp(patternString);

        if (!regexp) {
          const { source } = parentTransitiveNode;
          const { node } = source;

          this.logger.warn(
            { node },
            [
              `Regular expression /${patternString}/ is wrong or unsafe! Ignored.`,
              getNodeErrorText(
                source.getOriginalFileContent(),
                node,
                source.sourceFileId,
              ),
            ].join('\n'),
          );

          return result;
        }

        result.push([regexp, nestedSchema]);

        return result;
      }, []);
    }
    else if (patternProperties) {
      this.warnPropertiesAreIgnoredInSchema({
        messageHint: 'Property `patternProperties` in schema has wrong format.',
        properties: [
          'patternProperties',
        ],
      });
    }

    return propertyPatterns?.length
      ? propertyPatterns
      : undefined;
  }

  private extractDefaultKeyPattern(
    parentTransitiveNode: StructureTransitiveNode,
  ): StructureTransitiveNode['defaultKeyPattern'] {
    const patternString = this.getDataAs(
      'string',
      ['propertyNames', 'pattern'],
    );

    if (!patternString) {
      return undefined;
    }

    const regexp = createSafeRegExp(patternString);

    if (!regexp) {
      const { source } = parentTransitiveNode;
      const { node } = source;

      this.logger.warn(
        { node },
        [
          `Regular expression /${patternString}/ is wrong or unsafe! Ignored.`,
          getNodeErrorText(
            source.getOriginalFileContent(),
            node,
            source.sourceFileId,
          ),
        ].join('\n'),
      );
    }

    return regexp ?? undefined;
  }
}

function markPropertyAccess(
  node: StructureTransitiveNode,
  properties: TransitiveNode[],
): void {
  const flags = getStructurePropertyFlags(properties);

  if (flags.hasReadOnlyProperties) {
    node.hasReadOnlyProperties = true;
  }

  if (flags.hasWriteOnlyProperties) {
    node.hasWriteOnlyProperties = true;
  }
}

function applyInheritedAccess(
  node: StructureTransitiveNode,
  bases: TransitiveNode[],
  tree: ActiveJsoncTree,
): void {
  const inherited = collectStructureProperties(bases);

  markPropertyAccess(node, [...inherited.values()]);

  if (!node.properties) {
    return;
  }

  node.properties = Object.fromEntries(
    Object.entries(node.properties).map(([name, property]) => {
      const inheritedProperty = inheritPropertyAccess(property, inherited.get(name));

      if (inheritedProperty !== property) {
        appendPropertyAccessDescription(inheritedProperty, tree);
      }

      return [name, inheritedProperty];
    }),
  );

  node.nestedTransitiveNodes = [
    ...Object.values(node.properties),
    ...(node.propertyPatterns ?? []).map(([, property]) => property),
  ];
}

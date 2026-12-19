import { getAccessContext } from './oas3-utils';
import { isOas3DocumentForConversion } from '../../oas3';
import type {
  AbstractTransitiveNodeAnnotations,
  TransitiveNode,
} from '../../transitive-node';
import { getInheritedAnnotations, getPropertyAccessNotes } from '../../transitive-utils';
import type { ActiveJsoncTree } from '../active-jsonc-tree';
import {
  SchemaConvertorAbstract,
  type UnknownOptions,
} from '../schema-convertor';

export type SchemaConvertorSchemaAnnotationOptions = UnknownOptions;

const defaultOptions: SchemaConvertorSchemaAnnotationOptions = {};

const stringAnnotations = [
  ['$comment', 'comment'],
  ['description', 'description'],
  ['title', 'title'],
] as const;

const booleanAnnotations = [
  ['deprecated', 'deprecated'],
  ['readOnly', 'readOnly'],
  ['writeOnly', 'writeOnly'],
] as const;

/**
 * Appends access notes to the description of an extracted reusable OpenAPI property.
 */
export function appendPropertyAccessDescription(
  property: TransitiveNode,
  tree: ActiveJsoncTree,
): void {
  const { isReadOnly, isWriteOnly, annotations } = property;

  if (!isReadOnly && !isWriteOnly) {
    return;
  }

  const [root, section] = property.source.jsonPath;
  const isReusableModel = root === 'components' && section === 'schemas';

  if (!isReusableModel || !isOas3DocumentForConversion(tree.getData([]))) {
    return;
  }

  const sourceDescription = annotations?.description
    ?? getInheritedAnnotations(property).description;

  const description = sourceDescription?.trim();
  const existingSections = description?.split('\n\n') ?? [];

  const notes = getPropertyAccessNotes(property).filter((note) => (
    !existingSections.includes(note)
  ));

  if (notes.length) {
    property.annotations = {
      ...annotations,
      description: [...(description ? [description] : []), ...notes].join('\n\n'),
    };
  }
}

export class SchemaConvertorSchemaAnnotation extends SchemaConvertorAbstract<
  SchemaConvertorSchemaAnnotationOptions
> {
  convert(): TransitiveNode | null {
    const schema = this.jsoncTree.getData(this.path);

    if (!isSchemaRecord(schema)) {
      return null;
    }

    const annotationsByName = this.extractAnnotations(schema);

    if (annotationsByName.size === 0) {
      return null;
    }

    const annotations = Object.fromEntries(annotationsByName);
    const accessMarks = {
      ...(annotations['readOnly'] === true && { isReadOnly: true }),
      ...(annotations['writeOnly'] === true && { isWriteOnly: true }),
    };

    const transitiveNode = this.processNestedSchema({
      absPath: this.path,
      extendedPart: { isExcludedFromResult: true },
      skipCaching: true,
      skipConvertors: [
        ...this.props.skipConvertors ?? [],
        SchemaConvertorSchemaAnnotation,
      ],
    });

    if (!transitiveNode) {
      this.logger.warn(
        { node: this.source.node },
        'Schema annotations were attached to an unknown transitive node.',
      );

      return {
        ...accessMarks,
        annotations,
        source: this.source,
        type: 'unknown',
      };
    }

    delete transitiveNode.isExcludedFromResult;
    if (accessMarks.isReadOnly) {
      transitiveNode.isReadOnly = true;
    }

    if (accessMarks.isWriteOnly) {
      transitiveNode.isWriteOnly = true;
    }

    transitiveNode.annotations = {
      ...transitiveNode.annotations,
      ...annotations,
    };

    return transitiveNode;
  }

  getDefaultOptions(): SchemaConvertorSchemaAnnotationOptions {
    return defaultOptions;
  }

  registerHook(): SchemaConvertorAbstract {
    return this;
  }

  private extractAnnotations(
    schema: Record<string, unknown>,
  ): Map<keyof AbstractTransitiveNodeAnnotations, unknown> {
    const annotations = new Map<keyof AbstractTransitiveNodeAnnotations, unknown>();
    const summary = schema['summary'];

    for (const [schemaKey, annotationKey] of stringAnnotations) {
      const value = schema[schemaKey];

      if (typeof value === 'string') {
        annotations.set(annotationKey, value);
      }
      else if (value !== undefined) {
        this.warnInvalidAnnotation(schemaKey);
      }
    }

    if (typeof summary === 'string') {
      annotations.set('title', summary);
    }
    else if (summary !== undefined) {
      this.warnInvalidAnnotation('summary');
    }

    for (const [schemaKey, annotationKey] of booleanAnnotations) {
      const value = schema[schemaKey];

      if (typeof value !== 'boolean') {
        if (value !== undefined) {
          this.warnInvalidAnnotation(schemaKey);
        }

        continue;
      }

      const isDirectAccess = schemaKey !== 'deprecated'
        && (this.props.headerContext ?? getAccessContext(this.jsoncTree, this.path));

      if (!isDirectAccess) {
        annotations.set(annotationKey, value);
      }
    }

    if (Object.hasOwn(schema, 'default')) {
      annotations.set('default', schema['default']);
    }

    if (Array.isArray(schema['examples'])) {
      annotations.set('examples', schema['examples']);
    }
    else if (schema['examples'] !== undefined) {
      this.warnInvalidAnnotation('examples');
    }

    return annotations;
  }

  private warnInvalidAnnotation(schemaKey: string): void {
    this.logger.warn(
      { node: this.source.node },
      `Ignored invalid schema annotation "${schemaKey}".`,
    );
  }
}

function isSchemaRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

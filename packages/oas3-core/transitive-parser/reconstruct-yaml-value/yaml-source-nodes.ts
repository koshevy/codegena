import {
  type Alias,
  type Document,
  isAlias,
  isMap,
  isNode,
  isScalar,
  isSeq,
  type Node,
  type Pair,
  Scalar,
  visit,
  type YAMLMap,
} from 'yaml';

type PropertySources = Map<string, Pair>;

// The YAML 1.1 tag URI for the merge key (<<).
const mergeTag = 'tag:yaml.org,2002:merge';

function isMergeKey(key: unknown, hasDefaultMergeTag: boolean): boolean {
  if (!isScalar(key)) {
    return false;
  }

  const value: unknown = key.value;
  const isMergeSymbol = typeof value === 'symbol' && value.description === '<<';

  if (key.addToJSMap) {
    return isMergeSymbol;
  }

  return hasDefaultMergeTag && (!key.type || key.type === Scalar.PLAIN)
    && (isMergeSymbol || value === '<<');
}

/**
 * Finds the YAML syntax that contributed each effective mapping property.
 */
export function createYamlSourceLookup(document: Document): {
  resolveAlias: (node: Node) => Node;
  getPropertySources: (node: YAMLMap) => PropertySources;
} {
  const anchors = new Map<string, Node>();
  const aliasTargets = new WeakMap<Alias, Node>();
  const propertiesByMap = new WeakMap<YAMLMap, PropertySources>();

  const hasDefaultMergeTag = document.schema.tags.some((tag) => (
    tag.tag === mergeTag && !!tag.default
  ));

  visit(document, {
    Node(_key, node) {
      if (isAlias(node)) {
        const target = anchors.get(node.source);

        if (target) {
          aliasTargets.set(node, target);
        }

        return;
      }

      if (node.anchor) {
        anchors.set(node.anchor, node);
      }
    },
  });

  function resolveAlias(node: Node): Node {
    return isAlias(node) ? aliasTargets.get(node) ?? node : node;
  }

  function getPropertySources(node: YAMLMap): PropertySources {
    const indexed = propertiesByMap.get(node);

    if (indexed) {
      return indexed;
    }

    const properties: PropertySources = new Map();

    propertiesByMap.set(node, properties);

    return node.items.reduce<PropertySources>(function collectPropertySources(
      result,
      pair,
    ) {
      const { key, value } = pair;

      if (isMergeKey(key, hasDefaultMergeTag)) {
        const source = isNode(value) ? resolveAlias(value) : undefined;
        const sources = isSeq(source) ? source.items : [source];

        return sources.reduce<PropertySources>(
          (merged, item) => addMergedPropertySources(merged, item),
          result,
        );
      }

      const keyNode = isNode(key) ? resolveAlias(key) : undefined;

      if (!isScalar(keyNode)) {
        return result;
      }

      const name: unknown = keyNode.value;
      const isScalarKey = typeof name !== 'object' || name === null;

      if (isScalarKey) {
        const property = name === null ? '' : String(name);

        result.set(property, pair);
      }

      return result;
    }, properties);
  }

  function addMergedPropertySources(
    properties: PropertySources,
    source: unknown,
  ): PropertySources {
    const map = isNode(source) ? resolveAlias(source) : undefined;

    if (!isMap(map)) {
      return properties;
    }

    getPropertySources(map).forEach((origin, property) => {
      if (!properties.has(property)) {
        properties.set(property, origin);
      }
    });

    return properties;
  }

  return { resolveAlias, getPropertySources };
}

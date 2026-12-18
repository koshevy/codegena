import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';

const transitiveNodeCacheKeyOption = 'transitiveNodeCacheKey';

/**
 * Adds a cache key to a transitive node derived for a conditional branch.
 */
export function createCachedConditionalVariantNode<
  TTransitiveNode extends TransitiveNode,
>(
  transitiveNode: TTransitiveNode,
  cacheKey: string,
): TTransitiveNode {
  const baseCacheKey = transitiveNode.options?.[transitiveNodeCacheKeyOption];
  const variantCacheKey = typeof baseCacheKey === 'string'
    ? JSON.stringify([cacheKey, baseCacheKey])
    : cacheKey;

  return {
    ...transitiveNode,
    options: {
      ...transitiveNode.options,
      [transitiveNodeCacheKeyOption]: variantCacheKey,
    },
  };
}

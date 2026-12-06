import type { LoaderFunctionArgs } from 'react-router-dom';

import { initializeBrowserServices } from '../../services';
import {
  convertedSpecificationSchema,
  type ConvertedSpecification,
  loadSpecification,
} from '../../services/specification';

/**
 * Own service initialization and abortable conversion for one router session.
 */
export function createSpecificationLoader(
  appBuildId: string,
): (args: LoaderFunctionArgs) => Promise<ConvertedSpecification> {
  let servicesReady: Promise<void> | undefined;

  return async ({ params, request }) => {
    const pendingServices = servicesReady ??= initializeBrowserServices(appBuildId);

    try {
      await pendingServices;
    }
    catch (error) {
      if (servicesReady === pendingServices) {
        servicesReady = undefined;
      }

      throw error;
    }

    request.signal.throwIfAborted();

    const { searchParams } = new URL(request.url);
    const graphUrl = searchParams.get('graph');

    if (graphUrl) {
      const response = await fetch(new URL(graphUrl, request.url), {
        mode: 'same-origin',
        signal: request.signal,
      });

      if (!response.ok) {
        throw new Error(`Could not load the graph (HTTP ${response.status}).`);
      }

      const snapshot: unknown = await response.json();

      return convertedSpecificationSchema.parse(snapshot);
    }

    const specUrl = params['specUrl'];

    if (!specUrl) {
      throw new Error('A specification URL is required.');
    }

    const value = await loadSpecification(specUrl, request.signal, appBuildId);

    return convertedSpecificationSchema.parse(value);
  };
}

export type { ConvertedSpecification };

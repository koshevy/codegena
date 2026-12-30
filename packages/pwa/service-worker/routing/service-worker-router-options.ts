import type {
  ServiceWorkerCompanionConnection,
} from '@codegena/pwa/companion-connection';
import type { ExecutionContext } from 'hono';

/**
 * Configuration for the central HTTP router. Its companion connection is owned
 * and updated by the Service Worker's message listener.
 */
export interface ServiceWorkerRouterOptions {
  companion: ServiceWorkerCompanionConnection;
  fetchNetwork?: (request: Request, context: ExecutionContext) => Promise<Response>;
  origin: string;
}

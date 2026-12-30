import { defineServiceWorkerRoute } from '@codegena/pwa/route-execution';

import { handleGraphSearchRequest } from './handle-graph-search-request';

export default defineServiceWorkerRoute(handleGraphSearchRequest);

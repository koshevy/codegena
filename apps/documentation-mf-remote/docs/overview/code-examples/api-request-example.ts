/* eslint-disable max-len */
export const apiRequestExample = `/**
 * Represents a request that was made to the API. Including what Token was used
 * and what resource was accessed.
 */
export interface ApiRequest {
  /**
   * The unique id used to identify a single request.
   */
  requestId?: \`\${string}-\${string}-\${string}-\${string}-\${string}\`;
  /**
   * The time at which the request was processed by the server.
   */
  timestamp?: \`\${number}-\${number}-\${number}T\${number}:\${number}:\${number}\${string}\`;
  action?: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE';
  result?: 'SUCCESS' | 'DENY';
  actor?: {
    id?: \`\${string}-\${string}-\${string}-\${string}-\${string}\`;
    account?: string;
    jti?: string;
    userAgent?: string;
    requestIp?: string;
  };
  resource?: {
    type?: 'ITEM' | 'VAULT';
    vault?: {
      id?: string;
    };
    item?: {
      id?: string;
    };
    itemVersion?: number;
  };
}`;

export interface AuditOptions {
  cwd?: string;
  timeout?: number;
}

/**
 * Runs npm audit and rejects if any advisory lacks an active exception.
 * Reads .vulnerabilities-ignore.json from cwd, which defaults to the current directory.
 */
export declare function run(options?: AuditOptions): Promise<void>;

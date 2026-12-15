export interface ConsolePluginOptions {
  /** Endpoint path for receiving logs (default: "/__console") */
  endpoint?: string;
  /** Whether to include stack traces (default:  false) */
  includeStackTrace?:  boolean;
  /** Filter which console methods to forward (default: all) */
  methods?: string[];
  /** Custom prefix for server-side output */
  prefix?: string;
  /** Whether the plugin is enabled (default: true) */
  enabled?:  boolean;
}

export interface ConsoleLogPayload {
  method: string;
  args: unknown[];
  timestamp: number;
  stack?: string;
}
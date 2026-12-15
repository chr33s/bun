import type { BunPlugin } from "bun";
import type { ConsolePluginOptions } from "./types";
import { createClientCode } from "./client";

export type { ConsolePluginOptions } from "./types";
export { createConsoleHandler } from "./server";

const VIRTUAL_MODULE_ID = "virtual:bun-plugin-console";
const RESOLVED_VIRTUAL_MODULE_ID = "\0" + VIRTUAL_MODULE_ID;

const ALL_METHODS = [
  "log", "warn", "error", "info", "debug", "trace", "table",
  "group", "groupCollapsed", "groupEnd", "clear", "count", "countReset",
  "time", "timeEnd", "timeLog", "assert", "dir", "dirxml",
];

export default function consolePlugin(
  options: ConsolePluginOptions = {}
): BunPlugin {
  const resolvedOptions:  Required<ConsolePluginOptions> = {
    endpoint: options.endpoint ??  "/__console",
    includeStackTrace: options.includeStackTrace ?? false,
    methods:  options.methods ?? ALL_METHODS,
    prefix: options.prefix ??  "[browser]",
    enabled: options.enabled ??  true,
  };

  return {
    name: "bun-plugin-console",
    setup(build) {
      if (!resolvedOptions. enabled) return;

      // Handle virtual module resolution
      build.onResolve({ filter: new RegExp(`^${VIRTUAL_MODULE_ID}$`) }, () => {
        return {
          path: RESOLVED_VIRTUAL_MODULE_ID,
          namespace:  "bun-plugin-console",
        };
      });

      // Load virtual module with client code
      build. onLoad(
        { filter:  /.*/, namespace: "bun-plugin-console" },
        () => {
          return {
            contents: createClientCode(resolvedOptions),
            loader: "js",
          };
        }
      );
    },
  };
}
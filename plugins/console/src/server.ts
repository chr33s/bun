import type { ConsoleLogPayload, ConsolePluginOptions } from "./types";

const COLORS = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  gray: "\x1b[90m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
};

const METHOD_COLORS:  Record<string, string> = {
  error:  COLORS.red,
  warn: COLORS.yellow,
  info: COLORS. blue,
  debug: COLORS.gray,
  trace: COLORS.gray,
  log: COLORS. reset,
  table: COLORS.cyan,
  group: COLORS.magenta,
  groupCollapsed: COLORS. magenta,
  groupEnd: COLORS.magenta,
};

function formatValue(value: unknown, depth = 0): string {
  if (value === null) return COLORS.bold + "null" + COLORS.reset;
  if (value === undefined) return COLORS.gray + "undefined" + COLORS.reset;

  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return COLORS.yellow + String(value) + COLORS.reset;
  }

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    
    if (obj.__type === "Error") {
      return `${COLORS.red}${obj.name}:  ${obj.message}${COLORS.reset}${obj.stack ?  "\n" + obj. stack : ""}`;
    }
    
    if (obj.__type === "Date") {
      return COLORS.magenta + String(obj.value) + COLORS.reset;
    }
    
    if (obj.__type === "RegExp") {
      return COLORS.red + String(obj.value) + COLORS.reset;
    }

    if (Array. isArray(value)) {
      if (depth > 2) return "[Array]";
      const items = value.map((v) => formatValue(v, depth + 1)).join(", ");
      return `[${items}]`;
    }

    if (depth > 2) return "[Object]";
    const entries = Object.entries(obj)
      .map(([k, v]) => `${k}: ${formatValue(v, depth + 1)}`)
      .join(", ");
    return `{ ${entries} }`;
  }

  return String(value);
}

export function createConsoleHandler(options:  ConsolePluginOptions = {}) {
  const endpoint = options.endpoint || "/__console";

  return async function handleConsoleRequest(
    req: Request
  ): Promise<Response | null> {
    const url = new URL(req.url);

    if (req.method !== "POST" || url.pathname !== endpoint) {
      return null;
    }

    try {
      const payload:  ConsoleLogPayload & { prefix?:  string } = await req.json();
      const { method, args, stack, prefix } = payload;

      const color = METHOD_COLORS[method] || COLORS.reset;
      const methodLabel = `${color}[${method. toUpperCase()}]${COLORS.reset}`;
      const prefixStr = prefix ? `${COLORS.dim}${prefix}${COLORS.reset} ` : "";
      const formattedArgs = args.map((arg) => formatValue(arg)).join(" ");

      console.log(`${prefixStr}${methodLabel} ${formattedArgs}`);

      if (stack && options.includeStackTrace) {
        console.log(COLORS.gray + stack + COLORS.reset);
      }

      return new Response("OK", { status: 200 });
    } catch (error) {
      console.error("Failed to parse console log:", error);
      return new Response("Bad Request", { status:  400 });
    }
  };
}
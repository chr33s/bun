import type { ConsolePluginOptions } from "./types";

export function createClientCode(options: Required<ConsolePluginOptions>): string {
  return `
(function() {
  const ENDPOINT = ${JSON.stringify(options.endpoint)};
  const INCLUDE_STACK = ${options.includeStackTrace};
  const METHODS = ${JSON.stringify(options.methods)};
  const PREFIX = ${JSON.stringify(options.prefix)};

  const originalConsole = {};
  const seen = new WeakSet();

  function serialize(value, depth = 0) {
    if (depth > 10) return "[Max Depth]";
    
    if (value === null) return null;
    if (value === undefined) return undefined;
    
    const type = typeof value;
    
    if (type === "string" || type === "number" || type === "boolean") {
      return value;
    }
    
    if (type === "bigint") {
      return value.toString() + "n";
    }
    
    if (type === "symbol") {
      return value.toString();
    }
    
    if (type === "function") {
      return "[Function:  " + (value.name || "anonymous") + "]";
    }
    
    if (value instanceof Error) {
      return {
        __type: "Error",
        name: value.name,
        message: value.message,
        stack: value.stack
      };
    }
    
    if (value instanceof Date) {
      return { __type: "Date", value: value.toISOString() };
    }
    
    if (value instanceof RegExp) {
      return { __type:  "RegExp", value: value.toString() };
    }
    
    if (typeof Element !== "undefined" && value instanceof Element) {
      return "[Element: <" + value.tagName. toLowerCase() + 
        (value.id ? "#" + value.id : "") + 
        (value.className ? "." + value.className. split(" ").join(".") : "") + ">]";
    }
    
    if (typeof Node !== "undefined" && value instanceof Node) {
      return "[Node: " + value.nodeName + "]";
    }
    
    if (typeof value === "object") {
      if (seen.has(value)) {
        return "[Circular]";
      }
      seen.add(value);
      
      try {
        if (Array.isArray(value)) {
          return value.map(item => serialize(item, depth + 1));
        }
        
        const result = {};
        for (const key of Object.keys(value)) {
          try {
            result[key] = serialize(value[key], depth + 1);
          } catch {
            result[key] = "[Unserializable]";
          }
        }
        return result;
      } finally {
        seen. delete(value);
      }
    }
    
    return String(value);
  }

  function getStack() {
    if (! INCLUDE_STACK) return undefined;
    const err = new Error();
    const stack = err.stack || "";
    const lines = stack.split("\\n").slice(3);
    return lines.join("\\n");
  }

  function sendLog(method, args) {
    const payload = {
      method,
      args:  args.map(arg => serialize(arg)),
      timestamp: Date. now(),
      stack: getStack(),
      prefix: PREFIX
    };

    try {
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type":  "application/json" },
        body:  JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
    } catch {}
  }

  METHODS.forEach(method => {
    if (typeof console[method] === "function") {
      originalConsole[method] = console[method]. bind(console);
      console[method] = function(...args) {
        sendLog(method, args);
        return originalConsole[method](...args);
      };
    }
  });

  window.addEventListener("beforeunload", () => {
    if (navigator.sendBeacon) {
      // Flush any pending logs
    }
  });
})();
`;
}
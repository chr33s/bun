# bun-plugin-console

A Bun bundler plugin that forwards browser console logs to the dev server console.  See your browser's `console. log`, `console.error`, and other console output directly in your terminal.

## Installation

```bash
bun add -d bun-plugin-console
```

## Usage

### 1. Add the plugin to your build config

```typescript
import consolePlugin from "bun-plugin-console";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [
    consolePlugin({
      endpoint: "/__console",
      includeStackTrace:  true,
      prefix: "[browser]",
    }),
  ],
});
```

### 2. Import the virtual module in your client code

```typescript
// In your main client entry point
import "virtual:bun-plugin-console";

// Now all console methods are forwarded to the server
console.log("This will appear in your terminal!");
console.error("Errors too!");
```

### 3. Add the console handler to your server

```typescript
import { createConsoleHandler } from "bun-plugin-console/server";

const consoleHandler = createConsoleHandler({
  endpoint: "/__console",
  includeStackTrace:  true,
});

Bun. serve({
  port: 3000,
  async fetch(req) {
    // Handle console log requests
    const consoleResponse = await consoleHandler(req);
    if (consoleResponse) return consoleResponse;

    // Your other routes... 
    return new Response("Hello!");
  },
});
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `endpoint` | `string` | `"/__console"` | HTTP endpoint for receiving logs |
| `includeStackTrace` | `boolean` | `false` | Include stack traces in output |
| `methods` | `string[]` | All methods | Filter which console methods to forward |
| `prefix` | `string` | `"[browser]"` | Prefix for terminal output |
| `enabled` | `boolean` | `true` | Enable/disable the plugin |

## Supported Console Methods

- `log`, `warn`, `error`, `info`, `debug`, `trace`
- `table`, `dir`, `dirxml`
- `group`, `groupCollapsed`, `groupEnd`
- `count`, `countReset`
- `time`, `timeEnd`, `timeLog`
- `assert`, `clear`

## How It Works

1. **Build time**: The plugin injects a virtual module that wraps all console methods
2. **Runtime**: When your browser code calls `console.log()`, the wrapper: 
   - Serializes the arguments (handling circular refs, DOM elements, etc.)
   - Sends them via `fetch()` to your dev server
   - Calls the original console method (so browser DevTools still work)
3. **Server side**: The console handler receives the logs and prints them with ANSI colors

## License

MIT

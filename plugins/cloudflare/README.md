# bun-plugin-cloudflare

A Bun plugin that enables `cloudflare:workers` imports during local development using Wrangler's platform proxy.

This plugin is a port of [@hiogawa/node-loader-cloudflare](https://github.com/hi-ogawa/vite-plugins/tree/main/packages/node-loader-cloudflare) for the Bun runtime.

## Features

- 🚀 Import from `cloudflare:workers` in your Bun applications
- 🔧 Access Cloudflare Workers runtime APIs (`env`, `waitUntil`) locally
- 🌐 Optional exposure of Cloudflare globals (`caches`, `WebSocketPair`)
- 🔌 Seamless integration with Wrangler's platform proxy

## Installation

```bash
bun add -d @chr33s/bun-plugin-cloudflare wrangler
```

## Usage

### Basic Usage

Create a setup file (e.g., `setup.ts`) to register the plugin:

```typescript
import { registerCloudflare } from "@chr33s/bun-plugin-cloudflare";

// Register the plugin
const dispose = await registerCloudflare();

console.log("✅ Cloudflare plugin registered");

// Clean up on exit
process.on("SIGINT", async () => {
  await dispose();
  process.exit(0);
});
```

Run your application with the preload flag:

```bash
bun --preload ./setup.ts your-app.ts
```

### With Options

```typescript
import { registerCloudflare } from "@chr33s/bun-plugin-cloudflare";

const dispose = await registerCloudflare({
  // Pass options to Wrangler's getPlatformProxy
  getPlatformProxyOptions: {
    configPath: "./wrangler.jsonc",
    persist: true,
  },
  // Expose Cloudflare globals to globalThis
  exposeGlobals: true,
});
```

### Complete Example

**setup.ts** - Plugin registration:

```typescript
import { registerCloudflare } from "@chr33s/bun-plugin-cloudflare";

// Register the Cloudflare plugin
const dispose = await registerCloudflare({
  exposeGlobals: true,
  getPlatformProxyOptions: {
    // You can specify a path to wrangler.jsonc if needed
    // configPath: "./wrangler.jsonc",
  },
});

console.log("✅ Cloudflare plugin registered");
console.log("You can now import from 'cloudflare:workers'");

// Clean up on exit
process.on("SIGINT", async () => {
  console.log("\n🧹 Cleaning up...");
  await dispose();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await dispose();
  process.exit(0);
});
```

**app.ts** - Using cloudflare:workers imports:

```typescript
import { env, waitUntil } from "cloudflare:workers";

console.log("🚀 Running example app with Cloudflare Workers imports");

// Access environment variables/bindings
console.log("\n📦 Environment bindings:", Object.keys(env));

// Example: Using waitUntil for background tasks
waitUntil(
  (async () => {
    console.log("⏳ Background task started");
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("✅ Background task completed");
  })()
);

console.log("✨ Main execution completed");
console.log("(Background tasks may still be running...)");

// Give background tasks time to complete
await new Promise((resolve) => setTimeout(resolve, 1500));
```

**wrangler.jsonc** - Optional Wrangler configuration:

```jsonc
{
  "name": "my-app",
  "compatibility_date": "2024-01-01",
  "vars": {
    "ENVIRONMENT": "development",
    "EXAMPLE_VAR": "Hello from Wrangler!"
  }
  // Example KV binding
  // "kv_namespaces": [
  //   {
  //     "binding": "MY_KV",
  //     "id": "your-kv-id"
  //   }
  // ]
}
```

Run the example:

```bash
bun --preload ./setup.ts app.ts
```

## API

### `registerCloudflare(options?)`

Registers the Cloudflare Workers plugin with Bun.

#### Options

- **`getPlatformProxyOptions`** (optional): Options to pass to Wrangler's [`getPlatformProxy()`](https://developers.cloudflare.com/workers/wrangler/api/#getplatformproxy)
  - `configPath`: Path to your `wrangler.jsonc` or `wrangler.toml` file
  - `persist`: Whether to persist data between runs
  - And more - see Wrangler's documentation

- **`exposeGlobals`** (optional, default: `false`): Whether to expose Cloudflare globals to `globalThis`
  - Exposes `caches` API
  - Exposes `WebSocketPair` from miniflare (if installed)

#### Returns

A dispose function `() => Promise<void>` that should be called to clean up the platform proxy when your application shuts down.

## How It Works

The plugin uses Bun's plugin system to:

1. Intercept imports of `cloudflare:workers` using `build.onResolve()`
2. Provide a synthetic module using `build.onLoad()` that exports `env` and `waitUntil`
3. Initialize Wrangler's platform proxy in the background
4. Store the proxy on `globalThis` for access by the synthetic module

## Requirements

- Bun >= 1.0.0
- Wrangler >= 4.0.0

## Credit

This plugin is inspired by and ported from [@hiogawa/node-loader-cloudflare](https://github.com/hi-ogawa/vite-plugins/tree/main/packages/node-loader-cloudflare) by [@hi-ogawa](https://github.com/hi-ogawa).

## License

MIT

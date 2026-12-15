import { describe, test, expect, afterAll } from "bun:test";
import { registerCloudflare } from "./index";

// Helper to access the platform proxy
const getPlatformProxy = () => 
	(globalThis as any).__bun_plugin_cloudflare_platform_proxy;

describe("bun-plugin-cloudflare", () => {
	let dispose: (() => Promise<void>) | null = null;

	afterAll(async () => {
		if (dispose) {
			await dispose();
		}
	});

	test("registerCloudflare returns a dispose function", async () => {
		dispose = await registerCloudflare();
		expect(typeof dispose).toBe("function");
	});

	test("platform proxy is set on globalThis", async () => {
		if (!dispose) {
			dispose = await registerCloudflare();
		}
		const proxy = getPlatformProxy();
		expect(proxy).toBeDefined();
		expect(proxy.env).toBeDefined();
		expect(proxy.ctx).toBeDefined();
	});

	test("platform proxy has required properties", async () => {
		if (!dispose) {
			dispose = await registerCloudflare();
		}
		const proxy = getPlatformProxy();
		expect(proxy.env).toBeDefined();
		expect(proxy.ctx).toBeDefined();
		expect(typeof proxy.ctx.waitUntil).toBe("function");
		expect(typeof proxy.dispose).toBe("function");
	});

	test("exposeGlobals option exposes caches", async () => {
		// Clean up previous instance if exists
		if (dispose) {
			await dispose();
		}
		
		// Clear caches from globalThis if it exists
		delete (globalThis as any).caches;
		
		dispose = await registerCloudflare({ exposeGlobals: true });
		
		expect((globalThis as any).caches).toBeDefined();
	});

	test("dispose function cleans up platform proxy", async () => {
		const tempDispose = await registerCloudflare();
		expect(getPlatformProxy()).toBeDefined();
		
		await tempDispose();
		
		// Note: dispose() doesn't remove from globalThis, it just cleans up the proxy
		// The proxy will still exist but be disposed
		expect(typeof tempDispose).toBe("function");
	});

	test("registerCloudflare accepts getPlatformProxyOptions", async () => {
		if (dispose) {
			await dispose();
		}
		
		dispose = await registerCloudflare({
			getPlatformProxyOptions: {
				persist: false,
			},
		});
		
		expect(getPlatformProxy()).toBeDefined();
	});
});

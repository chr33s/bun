import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { minifyPlugin, cssPlugin, svgPlugin, imagePlugin } from "./index";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const TEST_DIR = join(import.meta.dir, ".test-fixtures");
const OUT_DIR = join(import.meta.dir, ".test-output");

beforeAll(async () => {
  await mkdir(TEST_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  // Create test CSS file
  await writeFile(
    join(TEST_DIR, "test.css"),
    `
    .foo {
      color: rgb(255, 0, 0);
      margin-top: 10px;
      margin-right: 10px;
      margin-bottom: 10px;
      margin-left: 10px;
    }
  `
  );

  // Create test SVG file
  await writeFile(
    join(TEST_DIR, "test.svg"),
    `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
      <rect x="0" y="0" width="100" height="100" fill="#ff0000"/>
      <!-- This is a comment that should be removed -->
    </svg>`
  );
});

afterAll(async () => {
  await rm(TEST_DIR, { recursive: true, force:  true });
  await rm(OUT_DIR, { recursive: true, force: true });
});

describe("minifyPlugin", () => {
  test("should be a valid Bun plugin", () => {
    const plugin = minifyPlugin();
    expect(plugin. name).toBe("bun-plugin-minify");
    expect(typeof plugin.setup).toBe("function");
  });

  test("should minify CSS", async () => {
    const result = await Bun.build({
      entrypoints: [join(TEST_DIR, "test.css")],
      outdir: OUT_DIR,
      plugins: [cssPlugin()],
    });

    expect(result. success).toBe(true);
  });

  test("should optimize SVG", async () => {
    const result = await Bun.build({
      entrypoints: [join(TEST_DIR, "test.svg")],
      outdir: OUT_DIR,
      plugins: [svgPlugin()],
    });

    expect(result.success).toBe(true);
  });
});

describe("cssPlugin", () => {
  test("should accept custom options", () => {
    const plugin = cssPlugin({ minify: false });
    expect(plugin. name).toBe("bun-plugin-minify");
  });
});

describe("svgPlugin", () => {
  test("should accept custom options", () => {
    const plugin = svgPlugin({ multipass:  false, floatPrecision: 2 });
    expect(plugin.name).toBe("bun-plugin-minify");
  });
});

describe("imagePlugin", () => {
  test("should accept custom options", () => {
    const plugin = imagePlugin({ jpegQuality: 90, width: 800 });
    expect(plugin.name).toBe("bun-plugin-minify");
  });
});

import type { BunPlugin } from "bun";
import { transform } from "lightningcss";
import { optimize } from "svgo";
import sharp from "sharp";

export interface MinifyPluginOptions {
  css?: {
    /** Browser targets for CSS transpilation */
    targets?: Record<string, number>;
    /** Enable CSS minification (default: true) */
    minify?:  boolean;
  };
  svg?:  {
    /** Enable multipass optimization (default: true) */
    multipass?: boolean;
    /** Float precision for paths (default: 3) */
    floatPrecision?:  number;
    /** SVGO plugins configuration */
    plugins?:  Array<string | { name: string; params?: Record<string, unknown> }>;
  };
  image?: {
    /** JPEG quality (default: 80) */
    jpegQuality?: number;
    /** PNG compression level 0-9 (default: 9) */
    pngCompressionLevel?: number;
    /** WebP quality (default:  80) */
    webpQuality?: number;
    /** AVIF quality (default: 50) */
    avifQuality?: number;
    /** Resize width */
    width?: number;
    /** Resize height */
    height?: number;
  };
}

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|avif|gif|tiff?)$/i;
const SVG_EXTENSION = /\.svg$/i;
const CSS_EXTENSION = /\.css$/i;

/**
 * Bun build plugin for minifying CSS, SVG, and images
 */
export function minifyPlugin(options: MinifyPluginOptions = {}): BunPlugin {
  return {
    name:  "bun-plugin-minify",
    setup(build) {
      // CSS minification via LightningCSS
      build.onLoad({ filter: CSS_EXTENSION }, async (args) => {
        const source = await Bun.file(args.path).text();
        const cssOptions = options.css ??  {};

        const { code } = transform({
          filename: args.path,
          code: Buffer.from(source),
          minify: cssOptions. minify ?? true,
          targets: cssOptions.targets,
        });

        return {
          contents: new TextDecoder().decode(code),
          loader: "css",
        };
      });

      // SVG optimization via SVGO
      build.onLoad({ filter: SVG_EXTENSION }, async (args) => {
        const source = await Bun.file(args.path).text();
        const svgOptions = options. svg ?? {};

        const result = optimize(source, {
          path: args.path,
          multipass: svgOptions.multipass ?? true,
          floatPrecision: svgOptions.floatPrecision ?? 3,
          plugins: svgOptions. plugins ??  ["preset-default"],
        });

        return {
          contents: result. data,
          loader:  "text",
        };
      });

      // Image optimization via Sharp
      build.onLoad({ filter: IMAGE_EXTENSIONS }, async (args) => {
        const imageOptions = options.image ?? {};
        const ext = args.path. split(".").pop()?.toLowerCase() ?? "";

        let pipeline = sharp(args.path);

        // Apply resize if specified
        if (imageOptions.width || imageOptions.height) {
          pipeline = pipeline.resize(imageOptions.width, imageOptions.height);
        }

        // Apply format-specific optimizations
        switch (ext) {
          case "jpg": 
          case "jpeg": 
            pipeline = pipeline. jpeg({
              quality: imageOptions.jpegQuality ?? 80,
              mozjpeg: true,
            });
            break;
          case "png":
            pipeline = pipeline.png({
              compressionLevel:  imageOptions.pngCompressionLevel ??  9,
            });
            break;
          case "webp":
            pipeline = pipeline.webp({
              quality:  imageOptions.webpQuality ?? 80,
            });
            break;
          case "avif":
            pipeline = pipeline.avif({
              quality:  imageOptions.avifQuality ?? 50,
            });
            break;
          case "gif": 
            pipeline = pipeline. gif();
            break;
          case "tif":
          case "tiff":
            pipeline = pipeline.tiff();
            break;
        }

        const buffer = await pipeline.toBuffer();

        return {
          contents: buffer,
          loader: "file",
        };
      });
    },
  };
}

// Named exports for individual plugins
export function cssPlugin(
  options?:  MinifyPluginOptions["css"]
): BunPlugin {
  return minifyPlugin({ css: options });
}

export function svgPlugin(
  options?: MinifyPluginOptions["svg"]
): BunPlugin {
  return minifyPlugin({ svg:  options });
}

export function imagePlugin(
  options?: MinifyPluginOptions["image"]
): BunPlugin {
  return minifyPlugin({ image: options });
}

export default minifyPlugin;
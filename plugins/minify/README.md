# bun-plugin-minify

A Bun build plugin for minifying and optimizing assets: 

- **CSS** → [@parcel/lightningcss](https://github.com/parcel-bundler/lightningcss) - Extremely fast CSS parser, transformer, and minifier
- **SVG** → [svgo](https://github.com/svg/svgo) - SVG Optimizer
- **Images** → [sharp](https://github.com/lovell/sharp) - High performance image processing

## Installation

```bash
bun add @chr33s/bun-plugin-minify lightningcss svgo sharp
```

## Usage

### Combined Plugin

```typescript
import minifyPlugin from "@chr33s/bun-plugin-minify";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir:  "./dist",
  plugins: [
    minifyPlugin({
      css: {
        minify:  true,
        targets: { chrome: 95 },
      },
      svg: {
        multipass: true,
        floatPrecision: 3,
      },
      image: {
        jpegQuality: 80,
        pngCompressionLevel: 9,
        webpQuality: 80,
      },
    }),
  ],
});
```

### Individual Plugins

```typescript
import { cssPlugin, svgPlugin, imagePlugin } from "@chr33s/bun-plugin-minify";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir:  "./dist",
  plugins: [
    cssPlugin({ minify: true }),
    svgPlugin({ multipass: true }),
    imagePlugin({ jpegQuality: 85 }),
  ],
});
```

## Options

### CSS Options

| Option    | Type                     | Default | Description                        |
| --------- | ------------------------ | ------- | ---------------------------------- |
| `minify`  | `boolean`                | `true`  | Enable CSS minification            |
| `targets` | `Record<string, number>` | -       | Browser targets for transpilation  |

### SVG Options

| Option           | Type      | Default            | Description                    |
| ---------------- | --------- | ------------------ | ------------------------------ |
| `multipass`      | `boolean` | `true`             | Enable multipass optimization  |
| `floatPrecision` | `number`  | `3`                | Float precision for paths      |
| `plugins`        | `array`   | `["preset-default"]` | SVGO plugins configuration   |

### Image Options

| Option                | Type     | Default | Description                    |
| --------------------- | -------- | ------- | ------------------------------ |
| `jpegQuality`         | `number` | `80`    | JPEG quality (0-100)           |
| `pngCompressionLevel` | `number` | `9`     | PNG compression level (0-9)    |
| `webpQuality`         | `number` | `80`    | WebP quality (0-100)           |
| `avifQuality`         | `number` | `50`    | AVIF quality (0-100)           |
| `width`               | `number` | -       | Resize width                   |
| `height`              | `number` | -       | Resize height                  |

## Supported Formats

### CSS
- `.css`

### SVG
- `.svg`

### Images
- `.jpg`, `.jpeg`
- `.png`
- `.webp`
- `.avif`
- `.gif`
- `.tif`, `.tiff`

## License

MIT

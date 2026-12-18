# Liquid metal shader

`liquid-metal.frag` is the `liquidMetalFragmentShader` from **@paper-design/shaders** v0.0.84,
copyright Paper Design, licensed **Apache-2.0** (full text in `LICENSE-paper-design.txt`).
Source: https://www.npmjs.com/package/@paper-design/shaders

The mount around it (`public/vendor/liquidmetal-*.js`) is ours.

## Why this and not the Framer component

The owner's reference (18 Dec 2026) was `framer.com/m/LiquidMetal-7nNZ.js`. That file's own header reads:
"This code is the exclusive property of Fred Moon. Any unauthorized use, reproduction, modification,
distribution, or incorporation into other software, in whole or in part, is strictly prohibited without
the express written permission of the author." So it is not used here, in whole or in part.

The same header points at what it is built on: "@paper-design/shaders-react (MIT License) which is subject
to its own license and excluded from this copyright claim." The published package is Apache-2.0 rather than
MIT, which is equally fine for commercial use and needs the attribution above kept with the file.

Attribution must stay in the built vendor file. Do not strip this notice when bumping the version number.

## Changes made to the shader (Apache-2.0 section 4b)

- `getImgFrame`: returns 1 immediately when `th <= 0`. The shader calls it with `th = 0`, and `smoothstep(0., 0., x)`
  is undefined in GLSL when its edges are equal. Most GPUs return 1; llvmpipe and ANGLE's software renderer return 0,
  which multiplied the opacity to zero and drew nothing at all. Verified here: `smoothstep(0., 0., 0.5)` returns 0 on
  ANGLE/llvmpipe. With no border to fade there is nothing for the function to do, so returning 1 keeps the intent and
  makes the result defined on every driver.

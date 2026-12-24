import { readFileSync } from 'fs';
import typescript from '@rollup/plugin-typescript';
import nodeResolve from '@rollup/plugin-node-resolve';
import json from '@rollup/plugin-json';

// The version comes from package.json, so the console banner cannot drift from the
// release (src/const.ts said 3.1.7 while the package was 4.0.9).
const { version } = JSON.parse(readFileSync('./package.json', 'utf8'));
// TEST=1 builds the bundle the tests load, with inline source maps for coverage, to a separate
// ignored file, so a test run never leaves a source map in the shipped dist/bar-card.js.
const test = !!process.env.TEST;

export default {
  input: 'src/bar-card.ts',
  output: {
    file: test ? 'tests/.build/bar-card.js' : 'dist/bar-card.js',
    format: 'es',
    sourcemap: test ? 'inline' : false,
    banner: `/* Bar Card ${version} */`,
    intro: `const CARD_VERSION = ${JSON.stringify(version)};`,
  },
  plugins: [
    nodeResolve(),
    typescript({ declaration: false, outDir: test ? 'tests/.build' : 'dist', sourceMap: test, inlineSources: test }),
    json(),
  ],
};

import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['preview.ts'],bundle:true,platform:'browser',format:'esm',target:'es2022',outfile:'dist/preview.js',minify:true,logLevel:'info'});
await copyFile('index.html','dist/index.html');
await copyFile('robots.txt','dist/robots.txt');

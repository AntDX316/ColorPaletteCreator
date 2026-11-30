import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('dist', {recursive:true});
for (const file of ['index.html','style.css','app.js','color.js','image-palette.js','palette.wasm']) await copyFile(file, `dist/${file}`);
console.log('Built browser app in dist/');

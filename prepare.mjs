// Keep editable components together. Generate only the route and public assets.
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
mkdirSync('src/pages', {recursive:true});
mkdirSync('public', {recursive:true});
writeFileSync('src/pages/index.astro', "---\nimport Home from '../../Home.astro';\n---\n<Home />\n");
for (const file of ['v.svg', 'lamp.svg', 'og.png']) copyFileSync(file, 'public/' + file);

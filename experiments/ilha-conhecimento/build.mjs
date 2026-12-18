import {build} from 'esbuild';
import fs from 'node:fs/promises';
const [{outputFiles:[bundle]},html,css,license]=await Promise.all([build({entryPoints:['app.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,legalComments:'none'}),fs.readFile('index.html','utf8'),fs.readFile('style.css','utf8'),fs.readFile('node_modules/three/LICENSE','utf8')]);
await fs.mkdir('dist',{recursive:true});await fs.writeFile('dist/Ilha-do-Conhecimento.html',html.replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="./app.js"></script>',()=>'<script>/* '+license+' */\n'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script>'));

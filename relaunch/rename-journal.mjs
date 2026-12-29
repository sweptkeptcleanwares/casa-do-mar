import {readdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
async function walk(dir){for(const ent of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,ent.name);if(ent.isDirectory())await walk(file);else if(file.endsWith('.html')){const before=await readFile(file,'utf8');const after=before.replace(/>(\s*)(?:The Homekeeping Journal|The Journal|Journal)(\s*)</g,'>$1Letters from the Veranda$2<');if(after!==before)await writeFile(file,after);}}}
await walk('dist');

import {mkdir,cp,readdir} from 'node:fs/promises';
const base=new URL('./',import.meta.url), dist=new URL('./dist/',base); await mkdir(dist,{recursive:true});
for(const name of ['index.html','src','vendor'])await cp(new URL(name,base),new URL(name,dist),{recursive:true});
console.log('Built local static residence viewer with '+(await readdir(new URL('src/',dist))).length+' source modules.');

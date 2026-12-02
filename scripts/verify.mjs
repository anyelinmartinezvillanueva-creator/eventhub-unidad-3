import { spawnSync } from 'node:child_process';
import { mkdir,writeFile } from 'node:fs/promises';
const folder='evidencias/local';await mkdir(folder,{recursive:true});
const results=[];
for(const [label,args] of [['pruebas',['test']],['tipos',['run','typecheck']],['compilacion',['run','build']]]){
 const start=new Date().toISOString();
 const result=spawnSync('npm.cmd',args,{shell:true,encoding:'utf8',env:{...process.env,NO_COLOR:'1'},maxBuffer:10*1024*1024});
 const log=(result.stdout||'')+(result.stderr||'');
 await writeFile(`${folder}/${label}.txt`,log);
 process.stdout.write(log);
 results.push({check:label,command:`npm ${args.join(' ')}`,startedAt:start,finishedAt:new Date().toISOString(),exitCode:result.status});
 await writeFile(`${folder}/verificacion.json`,JSON.stringify(results,null,2));
 if(result.status!==0)process.exit(result.status||1);
}

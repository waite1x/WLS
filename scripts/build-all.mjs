import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
const run=(cmd,args)=>{const p=spawnSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});if(p.status!==0)throw new Error(cmd+' failed')}
run(process.execPath,['scripts/build-platform.mjs'])
// Clean the generated publish directory so stale development configuration cannot remain.
rmSync('artifacts/publish',{recursive:true,force:true})
run('dotnet',['publish','samples/sample-app/host/WlsSampleApp.Host.csproj','-c','Release','--self-contained','false','-o',resolve('artifacts/publish')])
run(process.execPath,['samples/sample-app/scripts/build-plugins.mjs','--configuration','Release','--output',resolve('artifacts/publish/plugins')])
console.log('Publish complete: artifacts/publish')

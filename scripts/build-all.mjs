import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
const run=(cmd,args)=>{const p=spawnSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});if(p.status!==0)throw new Error(cmd+' failed')}
run(process.execPath,['scripts/build-platform.mjs'])
// Clean the generated publish directory so stale development configuration cannot remain.
rmSync('artifacts/publish',{recursive:true,force:true})
run('dotnet',['publish','templates/WLS.DemoHost/WLS.DemoHost.csproj','-c','Release','-p:WlsUseSourcePlatform=false','--self-contained','false','-o',resolve('artifacts/publish')])
run('dotnet',['build','samples/Orders/Backend/WLS.Orders.Backend.csproj','-c','Release','-p:WlsPluginsDirectory='+resolve('artifacts/publish/plugins')])
console.log('Publish complete: artifacts/publish')

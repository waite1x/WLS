import { spawnSync } from 'node:child_process'
import { mkdirSync, cpSync, copyFileSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const run=(cmd,args)=>{const p=spawnSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});if(p.status!==0)throw new Error(cmd+' failed')}
run(process.execPath,['scripts/build-platform.mjs'])
run('npm',['run','build:plugin'])
run('dotnet',['build','samples/Orders/Backend/WLS.Orders.Backend.csproj','-c','Release','-o',resolve('artifacts/backend')])
// Clean the generated publish directory so stale development configuration cannot remain.
rmSync('artifacts/publish',{recursive:true,force:true})
run('dotnet',['publish','templates/WLS.DemoHost/WLS.DemoHost.csproj','-c','Release','-p:WlsUseSourcePlatform=false','--self-contained','false','-o',resolve('artifacts/publish')])
const destination='artifacts/publish/plugins/orders'
rmSync(destination,{recursive:true,force:true})
mkdirSync(destination+'/server',{recursive:true})
cpSync('samples/Orders/Web/dist',destination+'/web',{recursive:true})
copyFileSync('artifacts/backend/WLS.Orders.Backend.dll',destination+'/server/WLS.Orders.Backend.dll')
if(existsSync('artifacts/backend/WLS.Orders.Backend.pdb'))copyFileSync('artifacts/backend/WLS.Orders.Backend.pdb',destination+'/server/WLS.Orders.Backend.pdb')
const manifest=JSON.parse(readFileSync('samples/Orders/plugin.json','utf8'))
manifest.web.styles=manifest.web.styles.filter(x=>existsSync(destination+'/web/'+x))
writeFileSync(destination+'/plugin.json',JSON.stringify(manifest,null,2))
console.log('Publish complete: artifacts/publish')

import { spawnSync } from 'node:child_process'
import { mkdirSync, copyFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
const run=(cmd,args,env={})=>{const p=spawnSync(cmd,args,{stdio:'inherit',env:{...process.env,...env},shell:process.platform==='win32'});if(p.status!==0)throw new Error(cmd+' failed')}
const vite=resolve('node_modules/vite/bin/vite.js')
mkdirSync('artifacts/nuget',{recursive:true})
mkdirSync('artifacts/npm',{recursive:true})
for(const mode of ['development','production']){
  run(process.execPath,[vite,'build','--config','src/app/runtime/vite.config.ts','--mode',mode],{NODE_ENV:mode})
  copyFileSync('node_modules/vue/dist/vue.runtime.esm-browser'+(mode==='production'?'.prod':'')+'.js','src/backend/WLS.Platform/wwwroot/runtime/'+mode+'/vue.js')
}
run(process.execPath,[vite,'build','--config','src/app/host/vite.config.ts'],{NODE_ENV:'production'})
run('dotnet',['pack','src/backend/WLS.Platform/WLS.Platform.csproj','-c','Release','-o','artifacts/nuget'])
rmSync('artifacts/packages/wls.platform/0.1.0',{recursive:true,force:true})
for(const p of ['sdk','ui','vite-plugin']) run('npm',['pack','./src/app/packages/'+p,'--pack-destination','artifacts/npm'])

import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
assert(!existsSync('artifacts/publish/appsettings.Development.json'), 'Production publish must not contain local development configuration')
const child=spawn('dotnet',['WLS.DemoHost.dll','--urls','http://127.0.0.1:5097'],{cwd:'artifacts/publish',env:{...process.env,ASPNETCORE_ENVIRONMENT:'Production',Wls__DevelopmentPlugins__0__Id:'orders',Wls__DevelopmentPlugins__0__ServerAssembly:'missing-dev.dll',Wls__DevelopmentPlugins__0__Origin:'http://localhost:5173'},stdio:'inherit'})
const base='http://127.0.0.1:5097'
try{
  let ready=false
  for(let i=0;i<100;i++){if(child.exitCode!==null)throw new Error('Host exited');try{ready=(await fetch(base+'/api/wls/runtime')).ok;if(ready)break}catch{}await new Promise(r=>setTimeout(r,150))}
  assert(ready,'host startup')
  const runtime=await (await fetch(base+'/api/wls/runtime')).json()
  assert.equal(runtime.mode,'production')
  for(const path of Object.values(runtime.imports)){const r=await fetch(base+path);assert(r.ok,path);assert.match(r.headers.get('content-type')??'',/javascript/)}
  const plugins=await (await fetch(base+'/api/wls/plugins')).json();assert.equal(plugins.length,2)
  assert.deepEqual(plugins.map(p=>p.id),['orders','system'])
  for(const plugin of plugins){
    assert((await fetch(base+plugin.entry)).ok)
    for(const css of plugin.styles)assert((await fetch(base+css)).ok)
    assert.equal(plugin.viteClient,null)
  }
  assert.equal((await (await fetch(base+'/api/wls/system')).json()).builtIn,true)
  assert.match(await (await fetch(base+'/app/plugins/orders/list')).text(),/importmap/)
  assert.equal((await fetch(base+'/plugin-assets/orders/0.1.0/missing.js')).status,404)
  assert.equal((await fetch(base+'/plugin-assets/orders/0.1.0/server/WLS.Orders.Backend.dll')).status,404)
  const orders=await (await fetch(base+'/api/orders')).json();assert.equal(orders.length,3)
  const created=await (await fetch(base+'/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'smoke',amount:1})})).json()
  assert.equal((await fetch(base+'/api/orders/'+created.id+'/approve',{method:'POST'})).status,204)
  const updated=await (await fetch(base+'/api/orders')).json();assert.equal(updated.find(x=>x.id===created.id).status,'已审核')
  console.log('PASS: NuGet host assets, DLL plugin, SPA fallback, isolation, REST API')
}finally{if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit')}}

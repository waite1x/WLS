import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const children = []
function start(command,args,options={}) {
  const p = spawn(command,args,{stdio:'inherit',...options})
  p.output=''
  if(p.stdout)p.stdout.on('data',chunk=>{p.output+=chunk.toString();process.stdout.write(chunk)})
  if(p.stderr)p.stderr.on('data',chunk=>{p.output+=chunk.toString();process.stderr.write(chunk)})
  children.push(p)
  return p
}
async function waitFor(url, child) {
  for(let i=0;i<200;i++){
    if(child.exitCode!==null)throw new Error('Process exited: '+url)
    try { if((await fetch(url)).ok)return }catch{}
    await new Promise(r=>setTimeout(r,200))
  }
  throw new Error('Timeout: '+url)
}
async function stop(child){
  if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit')}
}
const errors=[]
let browser
try {
  browser=await chromium.launch({executablePath:process.env.WLS_CHROMIUM||undefined,args:['--no-sandbox']})
  const prod=start('dotnet',['WLS.DemoHost.dll','--urls','http://localhost:5097'],{cwd:'artifacts/publish',env:{...process.env,ASPNETCORE_ENVIRONMENT:'Production'}})
  await waitFor('http://localhost:5097/api/wls/runtime',prod)
  const page=await browser.newPage()
  page.on('pageerror',e=>{errors.push(String(e));console.error('pageerror:',e)})
  page.on('console',m=>{if(m.type()==='error')console.error('browser:',m.text())})
  await page.goto('http://localhost:5097/app/')
  await page.getByText('2 个插件已加载').waitFor()
  await page.getByRole('link',{name:'系统信息'}).click()
  await page.getByText('平台内置插件',{exact:true}).waitFor()
  await page.getByRole('link',{name:'订单管理'}).click()
  await page.getByText('服务器采购',{exact:true}).waitFor()
  await page.getByRole('button',{name:'新增订单'}).click()
  await page.getByRole('dialog').getByRole('textbox').first().fill('浏览器测试订单')
  await page.getByRole('button',{name:'保存',exact:true}).click()
  const row=page.getByRole('row').filter({hasText:'浏览器测试订单'})
  await row.waitFor()
  await row.getByRole('button',{name:'审核'}).click()
  await row.getByText('已审核',{exact:true}).waitFor()
  await page.reload()
  await page.getByText('浏览器测试订单',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  await page.close()
  await stop(prod)
  console.log('PASS: production browser, shared identity, UI and order workflow')

  const build=spawnSync('dotnet',['build','templates/WLS.DemoHost/WLS.DemoHost.csproj','-c','Debug','-p:WlsUseSourcePlatform=false'],{stdio:'inherit'})
  assert.equal(build.status,0)
  const pluginDir=resolve('templates/WLS.DemoHost/plugins/orders/server')
  const hostDir=resolve('templates/WLS.DemoHost/bin/Debug/net10.0')
  assert(existsSync(resolve(pluginDir,'WLS.Orders.Backend.dll')))
  assert.equal(readFileSync(resolve(pluginDir,'WLS.Orders.Backend.pdb')).subarray(0,4).toString(),'BSJB')
  const symbols=spawnSync('dotnet',['run','--file','scripts/verify-debug-symbols.cs','--',
    resolve(pluginDir,'WLS.Orders.Backend.dll'),resolve('samples/Orders/Backend/OrdersController.cs')],{stdio:'inherit'})
  assert.equal(symbols.status,0)
  assert(!existsSync(resolve(hostDir,'WLS.Orders.Backend.dll')))
  assert(!readFileSync(resolve(hostDir,'WLS.DemoHost.deps.json'),'utf8').includes('WLS.Orders.Backend'))
  const dev=start('dotnet',['bin/Debug/net10.0/WLS.DemoHost.dll','--urls','http://localhost:5080'],{
    cwd:'templates/WLS.DemoHost',
    env:{...process.env,ASPNETCORE_ENVIRONMENT:'Development'},
    stdio:['ignore','pipe','pipe']
  })
  const base='http://localhost:5080'
  await waitFor(base+'/api/wls/runtime',dev)
  const plugins=await (await fetch(base+'/api/wls/plugins')).json()
  assert.deepEqual(plugins.map(p=>p.id),['orders','system'])
  assert.equal(plugins.find(p=>p.id==='orders').entry,'/plugin-assets/orders/0.1.0/index.js')
  assert.equal((await (await fetch(base+'/api/wls/system')).json()).builtIn,true)
  assert.equal((await (await fetch(base+'/api/orders')).json()).length,3)
  assert(dev.output.includes(resolve(pluginDir,'WLS.Orders.Backend.dll')), 'ABP must load the Debug DLL from the plugin output')
  const devPage=await browser.newPage()
  devPage.on('pageerror',e=>{errors.push(String(e));console.error('pageerror:',e)})
  devPage.on('console',m=>{if(m.type()==='error')console.error('dev browser:',m.text())})
  await devPage.goto('http://localhost:5080/app/plugins/orders/list')
  await devPage.getByText('服务器采购',{exact:true}).waitFor()
  await devPage.getByRole('link',{name:'系统信息'}).click()
  await devPage.getByText('平台内置插件',{exact:true}).waitFor()
  await devPage.getByRole('link',{name:'订单管理'}).click()
  await devPage.getByText('服务器采购',{exact:true}).waitFor()
  await devPage.getByPlaceholder('按名称搜索').fill('软件订阅')
  await devPage.getByText('软件订阅',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS: host Debug build stages and loads the plugin from the plugins directory')
} finally {
  if(browser)await browser.close()
  for(const child of children.reverse())await stop(child)
}

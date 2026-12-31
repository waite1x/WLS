import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const children = []
function start(command,args,options={}) {
  const p = spawn(command,args,{...options,stdio:'inherit'})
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
const pageFile='samples/Orders/Web/src/OrderList.vue'
const original=readFileSync(pageFile,'utf8')
let edited=false
try {
  browser=await chromium.launch({executablePath:process.env.WLS_CHROMIUM||undefined,args:['--no-sandbox']})
  const prod=start('dotnet',['WLS.DemoHost.dll','--urls','http://localhost:5097'],{cwd:'artifacts/publish',env:{...process.env,ASPNETCORE_ENVIRONMENT:'Production'}})
  await waitFor('http://localhost:5097/api/wls/runtime',prod)
  const page=await browser.newPage()
  page.on('pageerror',e=>{errors.push(String(e));console.error('pageerror:',e)})
  page.on('console',m=>{if(m.type()==='error')console.error('browser:',m.text())})
  await page.goto('http://localhost:5097/app/')
  await page.getByText('1 个插件已加载').waitFor()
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

  const build=spawnSync('dotnet',['build','samples/Orders/DevHost/WLS.Orders.DevHost.csproj'],{stdio:'inherit'})
  assert.equal(build.status,0)
  const dev=start('dotnet',['bin/Debug/net10.0/WLS.Orders.DevHost.dll','--urls','http://localhost:5080'],{cwd:'samples/Orders/DevHost',env:{...process.env,ASPNETCORE_ENVIRONMENT:'Development'}})
  await waitFor('http://localhost:5080/api/wls/runtime',dev)
  const vite=start(process.execPath,[resolve('node_modules/vite/bin/vite.js'),'--config','vite.config.mjs'],{cwd:'samples/Orders/Web',env:{...process.env,WLS_HOST:'http://localhost:5080'}})
  await waitFor('http://localhost:5173/@vite/client',vite)
  for(const path of ['/', '/index.html', '/plugins/orders/list']) {
    const response=await fetch('http://localhost:5173'+path,{headers:{Accept:'text/html'}})
    assert.equal(response.status,404,'Plugin server must not serve a standalone HTML page: '+path)
  }
  assert((await fetch('http://localhost:5173/src/index.ts')).ok)
  console.log('PASS: plugin Vite server exposes ESM/HMR only, no HTML entry or SPA fallback')
  const devPage=await browser.newPage()
  devPage.on('pageerror',e=>{errors.push(String(e));console.error('pageerror:',e)})
  devPage.on('console',m=>{if(m.type()==='error')console.error('dev browser:',m.text())})
  await devPage.goto('http://localhost:5080/app/plugins/orders/list')
  await devPage.getByText('服务器采购',{exact:true}).waitFor()
  await devPage.getByPlaceholder('按名称搜索').fill('软件订阅')
  await devPage.getByText('软件订阅',{exact:true}).waitFor()
  // Update only the SFC template, verify HMR preserves local state.
  edited=true
  writeFileSync(pageFile,original.replace('独立插件页面 · 共享 Element Plus、Pinia 和平台 HTTP 服务','HMR 验证页面'))
  await devPage.getByText('HMR 验证页面',{exact:true}).waitFor()
  assert.equal(await devPage.getByPlaceholder('按名称搜索').inputValue(),'软件订阅')
  assert.deepEqual(errors,[])
  console.log('PASS: development NuGet host, C# project references, real Vue HMR with state preserved')
} finally {
  if(edited)writeFileSync(pageFile,original)
  if(browser)await browser.close()
  for(const child of children.reverse())await stop(child)
}

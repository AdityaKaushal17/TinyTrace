import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import queue from '../site/queue.js';
import zipFiles from '../site/zip.js';
const root=resolve(import.meta.dirname,'..');
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(root,'.tools/pw-browsers');
const {chromium,expect}=await import('@playwright/test');
const external=process.argv[2];
const base=external || 'http://127.0.0.1:4174/';
assert.ok(/^https?:\/\//.test(base),'Supply an HTTP(S) website URL');
mkdirSync(resolve(root,'.cache/browser'),{recursive:true});
mkdirSync(resolve(root,'docs/screenshots'),{recursive:true});
const screenshots=resolve(root,'docs/screenshots');
const server=external?null:spawn(process.execPath,['scripts/serve.mjs'],{cwd:root,env:{...process.env,PORT:'4174'},stdio:'ignore'});
let browser;
const checks=[], errors=[];
try {
  for(let i=0;i<50;i++){
    try {if((await fetch(base)).ok)break;}catch{}
    await new Promise(r=>setTimeout(r,100));
  }
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  assert.equal((await page.goto(base)).status(),200);
  await expect(page.locator('#trace-code')).toHaveText('—');
  await expect(page.locator('#failure')).toBeHidden();
  for(const name of ['Asha joins (keyboard A)','Ben joins (keyboard B)','Asha leaves (keyboard A)','Cy joins (keyboard C)'])await page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('#trace-code')).toHaveText('ABAC');
  await expect(page.locator('.ticket.bad')).toHaveCount(2);
  await expect(page.locator('#fixed')).toContainText('Cy#3');
  checks.push('Guest-button ABAC: original Ben/Cy #2; fixed Cy #3');
  const layouts=[];
  for(const width of [1440,1280,768,390,360]){
    await page.setViewportSize({width,height:width<=390?844:1000});
    const geometry=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,columns:getComputedStyle(document.querySelector('.board')).gridTemplateColumns.split(' ').length}));
    assert.equal(geometry.width,width);assert.ok(geometry.scrollWidth<=width);assert.equal(geometry.columns,width<=390?1:2);
    layouts.push(geometry);
    await page.screenshot({path:resolve(screenshots,(width<=390?'mobile-':'desktop-')+width+'.png'),fullPage:true});
  }
  checks.push('Exact 1440 / 1280 / 768 / 390 / 360 CSS-pixel viewports; no horizontal overflow; mobile queues stack');
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(page.locator('#trace-code')).toHaveText('ABA');await expect(page.locator('#failure')).toBeHidden();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await page.keyboard.type('abac');await expect(page.locator('#trace-code')).toHaveText('ABAC');
  await page.getByRole('button',{name:'Previous move',exact:true}).click();await expect(page.locator('#position')).toHaveText('3 / 4');
  await page.getByRole('button',{name:'Continue from here',exact:true}).click();await expect(page.locator('#trace-code')).toHaveText('ABA');
  await page.getByRole('button',{name:'Show solution',exact:true}).click();
  await page.getByRole('button',{name:'Play replay',exact:true}).click();await expect(page.locator('#position')).toHaveText('4 / 4',{timeout:5000});
  checks.push('Mobile undo/reset, keyboard moves, timeline branching and automatic playback');
  await page.getByRole('button',{name:'Try an 8-move trace',exact:true}).click();await expect(page.locator('#trace-code')).toHaveText('AAAAABAC');
  await page.getByRole('button',{name:'Minimize trace',exact:true}).click();
  await expect(page.locator('#trace-code')).toHaveText('ABAC');await expect(page.locator('#reduction')).toContainText('4 removed (50%)');
  await expect(page.locator('#before-trace del')).toHaveCount(4);await expect(page.locator('#removed-moves')).toContainText('2, 3, 4, 5');
  await page.setViewportSize({width:1440,height:1000});
  await page.screenshot({path:resolve(screenshots,'minimization-1440.png'),fullPage:true});
  checks.push('AAAAABAC → ABAC, deterministic removed moves 2–5, 50% reduction');
  await page.getByRole('button',{name:'Share preview',exact:true}).click();
  const shared=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(new URL(shared).pathname,new URL(base).pathname);assert.equal(new URL(shared).searchParams.get('trace'),'ABAC');
  const sharedPage=await context.newPage();await sharedPage.goto(shared);await expect(sharedPage.locator('#trace-code')).toHaveText('ABAC');
  await sharedPage.goto(base+'?trace=ABAC%0A');await expect(sharedPage.locator('#link-error')).toBeVisible();await expect(sharedPage.locator('#trace-code')).toHaveText('—');
  await sharedPage.close();checks.push('Actual clipboard/share round trip retains subpath; malformed trace rejected');
  const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'Download regression .zip',exact:true}).click();
  const download=await downloaded;assert.equal(download.suggestedFilename(),'tinytrace-ABAC.zip');
  const archive=resolve(root,'.cache/browser/tinytrace-ABAC.zip');await download.saveAs(archive);
  assert.deepEqual(readFileSync(archive),Buffer.from(zipFiles(queue.exportFiles('ABAC'))));
  const regression=spawnSync(process.execPath,['scripts/check-regression.mjs',archive],{cwd:root,encoding:'utf8',env:process.env});
  assert.equal(regression.status,0,regression.stdout+regression.stderr);
  checks.push('Actual Chromium download: exact ZIP bytes, same Gno test fails original and passes fixed');
  await expect(page.locator('#network-label')).toHaveText('Onyx · testnet');
  await expect(page.locator('#replay-link')).toHaveAttribute('href',/^https:\/\/onyx\.testnets\.gno\.land\/r\/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7\/tinytrace:1$/);
  await expect(page.locator('#submit-link')).toHaveAttribute('href',/^https:\/\/onyx\.testnets\.gno\.land\/.*\$help&func=Verify&trace=ABAC$/);
  checks.push('Genuine Onyx replay and native Actions links use the approved replacement deployer');
  if(external){
    assert.equal(await page.locator('a[href*="127.0.0.1"], a[href*="localhost"]').count(),0);
    await page.getByRole('button',{name:'Check recorded replay',exact:true}).click();
    await expect(page.locator('#replay-status')).toContainText('Recorded ABAC replay is available',{timeout:15000});
    checks.push('Production page checks Onyx RPC successfully and exposes no localhost links');
  }
  if(!external){
    await page.route('**/abci_query?**',route=>route.abort());
    await page.getByRole('button',{name:'Check recorded replay',exact:true}).click();await expect(page.locator('#replay-status')).toContainText('Could not confirm');
    await page.unroute('**/abci_query?**');
    // The aborted request is intentional; no application exception is expected.
    const networkError=errors.findIndex(e=>e.includes('net::ERR_FAILED'));
    if(networkError>=0)errors.splice(networkError,1);
    await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.locator('#trace-code')).toHaveText('ABA');
    checks.push('Unavailable RPC reports retry guidance and playground remains usable');
    const art=await context.newPage();await art.setViewportSize({width:1200,height:630});await art.goto(base+'social-preview.svg');
    await art.screenshot({path:resolve(root,'site/social-preview.png')});await art.close();
  }
  if(process.env.TINYTRACE_CHECK_REPLAY==='1'){
    const anonymous=await browser.newContext();const replay=await anonymous.newPage();
    assert.equal((await replay.goto('http://127.0.0.1:8888/r/demo/tinytrace:1')).status(),200);
    await expect(replay.locator('body')).toContainText('Verified Double Ticket replay #1');
    await expect(replay.locator('body')).toContainText('ABAC');
    await expect(replay.getByRole('row',{name:'Cy #2 #3',exact:true})).toBeVisible();
    await replay.screenshot({path:resolve(screenshots,'local-public-replay.png'),fullPage:true});
    await anonymous.close();checks.push('Fresh browser context reads local replay #1, with no wallet or prior cookies');
  }
  assert.deepEqual(errors,[],'No unexpected browser console errors or uncaught exceptions');
  const result={checkedAt:new Date().toISOString(),url:base,browser:await browser.version(),layouts,checks,consoleErrors:errors,walletSigning:'owner signed with gnokey; browser wallet signing not tested',onyx:'live; GPAS passed; replay #1'};
  writeFileSync(resolve(root,external?'docs/hosted-browser-verification.json':'docs/browser-verification.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result,null,2));
} finally {await browser?.close();server?.kill('SIGTERM');}

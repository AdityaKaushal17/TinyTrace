// Records real browser interactions and actual Gno output. No wallet access.
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'..');
const onyx=JSON.parse(readFileSync(resolve(root,'docs/onyx-verification.json')));
assert.equal(onyx.gpas.status,'passed');assert.equal(onyx.trace,'ABAC');
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(root,'.tools/pw-browsers');
const {chromium}=await import('@playwright/test');
mkdirSync(resolve(root,'.cache/demo'),{recursive:true});mkdirSync(resolve(root,'docs/demo'),{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{cwd:root,env:{...process.env,PORT:'4175'},stdio:'ignore'});
let browser;
const base='http://127.0.0.1:4175/';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1600,height:900},recordVideo:{dir:resolve(root,'.cache/demo'),size:{width:1600,height:900}},reducedMotion:'reduce'});
 const page=await context.newPage(), video=page.video(), started=Date.now();
 const at=async seconds=>{const remaining=started+seconds*1000-Date.now();if(remaining>0)await new Promise(r=>setTimeout(r,remaining));};
 const caption=async(text)=>page.evaluate(text=>{
   let el=document.querySelector('#demo-caption');if(!el){el=document.createElement('div');el.id='demo-caption';document.body.append(el);}
   el.textContent=text;Object.assign(el.style,{position:'fixed',bottom:'12px',left:'50%',transform:'translateX(-50%)',zIndex:'999999',padding:'13px 22px',background:'#121217f5',color:'#efeee7',border:'1px solid #b9a3ff',borderRadius:'8px',font:'17px/1.4 system-ui',maxWidth:'90%',width:'max-content',boxShadow:'0 4px 30px #0008',pointerEvents:'none'});
 },text);
 await page.goto(base);await caption('TinyTrace · Find the smallest sequence that breaks the program.');
 await at(7);await page.getByRole('button',{name:'Asha joins (keyboard A)',exact:true}).click();await caption('Asha joins. Ben joins. Asha leaves. Cy joins.');
 await at(10);await page.getByRole('button',{name:'Ben joins (keyboard B)',exact:true}).click();
 await at(13);await page.getByRole('button',{name:'Asha leaves (keyboard A)',exact:true}).click();
 await at(16);await page.getByRole('button',{name:'Cy joins (keyboard C)',exact:true}).click();
 await caption('ABAC: Ben and Cy both hold #2. The fixed queue gives Cy #3.');
 await at(23);await page.getByRole('button',{name:'Previous move',exact:true}).click();await caption('Inspect the last good state, then the first failure.');
 await at(26);await page.getByRole('button',{name:'Next move',exact:true}).click();
 await at(29);await page.getByRole('button',{name:'Try an 8-move trace',exact:true}).click();await caption('A longer reproduction contains four unnecessary moves.');
 await at(32);await page.getByRole('button',{name:'Minimize trace',exact:true}).click();await page.locator('#minimization').scrollIntoViewIfNeeded();await caption('AAAAABAC → ABAC · 8 to 4 moves · same failure, 50% smaller.');
 await at(42);assert.equal((await page.goto(onyx.replayURL)).status(),200);
 assert.ok((await page.locator('body').innerText()).includes('Verified Double Ticket replay #'+onyx.replayId));
 assert.ok((await page.locator('body').innerText()).includes('ABAC'));
 await caption('Live Onyx testnet · replay #1 · GPAS passed · public, no wallet needed.');
 await at(53);await page.goto(base+'?trace=ABAC');
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download regression .zip',exact:true}).click();
 const download=await pending,archive=resolve(root,'.cache/demo/tinytrace-ABAC.zip');await download.saveAs(archive);
 const run=spawnSync(process.execPath,['scripts/check-regression.mjs',archive],{cwd:root,env:process.env,encoding:'utf8'});assert.equal(run.status,0,run.stdout+run.stderr);
 const evidence=JSON.parse(readFileSync(resolve(root,'docs/regression.json')));
 const html=`<!doctype html><html><head><meta charset="utf-8"><title>TinyTrace · Actual regression run</title><style>body{margin:60px;background:#121217;color:#efeee7;font:22px/1.5 system-ui}h1{font-size:34px}.meta{font:16px monospace;color:#b9a3ff}.columns{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:35px}section{background:#1b1b23;border:1px solid #393943;padding:24px;border-radius:10px}pre{font:16px/1.7 monospace;white-space:pre-wrap;overflow-wrap:anywhere}.fail{color:#f29a80}.pass{color:#8ddbb5}</style></head><body><h1>Same regression. One changed implementation.</h1><p>Actual output from the ZIP downloaded in this recording.</p><p class="meta">Byte-identical queue_test.gno · SHA-256 ${evidence.testSHA256}</p><div class="columns"><section><h2 class="fail">Original · FAIL</h2><pre>$ gno test -v .\n${escape(evidence.original.output)}</pre></section><section><h2 class="pass">Fixed · PASS</h2><pre>$ gno test -v .\n${escape(evidence.fixed.output)}</pre></section></div><p>Local Gno v1.9.0 · No test edits between runs · ${escape(evidence.checkedAt)}</p></body></html>`;
 const results=resolve(root,'.cache/demo/results.html');writeFileSync(results,html);await page.goto('file://'+results);
 await caption('The actual downloaded test fails on the original and passes unchanged on the fixed queue.');
 await at(68);await page.goto('https://github.com/AdityaKaushal17/TinyTrace');await caption('Public source and tests · github.com/AdityaKaushal17/TinyTrace');
 await at(71);await page.goto('https://adityakaushal17.github.io/TinyTrace/?trace=ABAC');
 assert.equal(await page.locator('#network-label').innerText(),'Onyx · testnet');
 await caption('Find it. Replay it. Prove it. · Play TinyTrace without a wallet · Mainnet pending funding');
 await at(75);await context.close();
 const raw=await video.path(),out=resolve(root,'.cache/demo/tinytrace-75s.webm');
 const ffmpeg=resolve(process.env.PLAYWRIGHT_BROWSERS_PATH,'ffmpeg-1013',process.platform==='darwin'?'ffmpeg-mac':'ffmpeg-linux');
 const trimmed=spawnSync(ffmpeg,['-y','-i',raw,'-t','75','-c','copy',out],{encoding:'utf8'});
 if(trimmed.status!==0)copyFileSync(raw,out);
 const mp4=resolve(root,'docs/demo/TinyTrace-demo.mp4');
 const encoded=spawnSync(process.env.FFMPEG||'ffmpeg',['-y','-i',out,'-t','75','-vf','scale=1920:1080','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',mp4],{encoding:'utf8'});
 assert.equal(encoded.status,0,encoded.stderr||String(encoded.error));
 const probe=spawnSync(process.env.FFPROBE||'ffprobe',['-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,pix_fmt','-of','json',mp4],{encoding:'utf8'});assert.equal(probe.status,0,probe.stderr);
 const media=JSON.parse(probe.stdout);assert.ok(Number(media.format.duration)>=60&&Number(media.format.duration)<=75.1);
 writeFileSync(resolve(root,'docs/demo/recording.json'),JSON.stringify({recordedAt:new Date().toISOString(),file:'TinyTrace-demo.mp4',targetSeconds:75,media,trimmed:trimmed.status===0,source:'real Chromium interactions, actual downloaded ZIP and Gno output',audio:'none; burned-in captions and narration script supplied',playgroundSource:'current local site; closing shot is the public GitHub Pages site',replayNetwork:'onyx-1',replayURL:onyx.replayURL,verificationTx:onyx.verification.hash,onyx:'live; GPAS passed; replay #1',mainnet:'not deployed; pending sponsored funds and approval',regressionTestSHA256:evidence.testSHA256},null,2)+'\n');
 console.log('Recorded docs/demo/TinyTrace-demo.mp4 with actual browser/Gno evidence.');
}finally{await browser?.close();server.kill('SIGTERM');}

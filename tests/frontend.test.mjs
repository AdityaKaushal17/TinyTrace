import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
function app(url='http://localhost:4173/') {
 const {document,window}=parseHTML(html), downloads=[], blobs=new Map();let tick;
 class TestURL extends URL {}
 TestURL.createObjectURL=b=>{const id='blob:'+blobs.size;blobs.set(id,b);return id;};TestURL.revokeObjectURL=()=>{};
 document.addEventListener('click',event=>{if(event.target.download)downloads.push({name:event.target.download,blob:blobs.get(event.target.href)});});
 const context=vm.createContext({document,location:new URL(url),navigator:{clipboard:{writeText:async text=>{context.copied=text;}}},URL:TestURL,Blob,TextEncoder,TextDecoder,Uint8Array,AbortSignal,atob,console,
  setTimeout:()=>1,setInterval:fn=>{tick=fn;return 1;},clearInterval:()=>{tick=null;},fetch:async()=>{throw Error('offline');}});
 for(const file of ['queue.js','zip.js','deployment.js','app.js'])vm.runInContext(readFileSync(new URL('../site/'+file,import.meta.url),'utf8'),context,{filename:file});
 const el=id=>document.getElementById(id), click=async id=>{assert.ok(!el(id).disabled,id+' must be enabled');return el(id).onclick({target:el(id)});};
 return {document,window,context,el,click,downloads,tick:()=>{assert.ok(tick);tick();}};
}
test('guest clicks, undo, reset, keyboard and failure state',async()=>{
 const a=app();const guests=a.el('guests').children;
 for(const i of [0,1,0,2])guests[i].onclick();
 assert.equal(a.el('trace-code').textContent,'ABAC');assert.match(a.el('headline').textContent,/move 4/);
 assert.equal(a.document.querySelectorAll('.ticket.bad').length,2);assert.equal(a.el('fixed').textContent.includes('#3'),true);
 assert.ok(guests[0].disabled);await a.click('undo');assert.equal(a.el('trace-code').textContent,'ABA');assert.equal(a.el('failure').hidden,true);
 await a.click('reset');assert.ok(a.el('undo').disabled);
 const e=new a.window.Event('keydown',{bubbles:true});e.key='a';a.document.body.dispatchEvent(e);assert.equal(a.el('trace-code').textContent,'A');
});
test('timeline scrubbing, branching, playback and jump to failure',async()=>{
 const a=app();await a.click('answer');await a.click('previous');assert.equal(a.el('position').textContent,'3 / 4');assert.ok(!a.el('branch').hidden);
 assert.equal(a.el('old').textContent.includes('Cy'),false);await a.click('next');assert.equal(a.el('position').textContent,'4 / 4');
 a.el('timeline').value='2';a.el('timeline').oninput({target:a.el('timeline')});await a.click('branch');assert.equal(a.el('trace-code').textContent,'AB');
 await a.click('answer');await a.click('play');assert.equal(a.el('position').textContent,'0 / 4');a.tick();assert.equal(a.el('position').textContent,'1 / 4');
 await a.click('play');await a.click('jump');assert.equal(a.el('position').textContent,'4 / 4');
});
test('no solution is exposed before request; limit, hint and minimum subsequence',async()=>{
 const a=app();assert.ok(a.el('hint-text').hidden);assert.ok(a.el('failure').hidden);assert.ok(a.el('export').hidden);
 await a.click('hint-button');assert.equal(a.el('hint-text').hidden,false);
 for(let i=0;i<8;i++)a.el('guests').children[0].onclick();assert.ok(a.el('guests').children[0].disabled);assert.match(a.el('headline').textContent,/Eight moves/);
 const b=app('https://example.test/?trace=AAAAABAC');await b.click('minimize');assert.equal(b.el('trace-code').textContent,'ABAC');assert.match(b.el('action-message').textContent,/minimum-length/);
 assert.equal(b.el('minimization').hidden,false);assert.equal(b.el('before-trace').textContent,'AAAAABAC');assert.equal(b.el('after-trace').textContent,'ABAC');
 assert.match(b.el('reduction').textContent,/4 removed \(50%\)/);assert.equal(b.el('before-trace').querySelectorAll('del').length,4);
 await b.click('long-example');assert.equal(b.el('trace-code').textContent,'AAAAABAC');assert.equal(b.el('minimization').hidden,true);
});
test('shared links, copy fallback and hosted network labeling',async()=>{
 const a=app('https://adityakaushal17.github.io/TinyTrace/?trace=ABAC');assert.equal(a.el('trace-code').textContent,'ABAC');assert.equal(a.el('replay-link').hidden,false);
 assert.match(a.el('replay-link').href,/^https:\/\/onyx\.testnets\.gno\.land\/r\/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7\/tinytrace:1$/);
 assert.equal(a.el('network-label').textContent,'Onyx · testnet');
 await a.click('share');assert.match(a.context.copied,/github.io\/TinyTrace\/\?challenge=double-ticket-v1&trace=ABAC/);
 a.context.navigator.clipboard.writeText=async()=>{throw Error('denied');};a.el('share-url').select=()=>{};await a.click('copy');assert.match(a.el('action-message').textContent,/Clipboard unavailable/);
 const b=app('https://example.test/?trace=ABAC%0A');assert.ok(!b.el('link-error').hidden);assert.equal(b.el('trace-code').textContent,'—');
});
test('downloaded regression bytes and ZIP come from current trace',async()=>{
 const a=app();await a.click('answer');await a.click('test');await a.click('download');
 assert.equal(a.downloads[0].name,'queue_test.gno');assert.match(await a.downloads[0].blob.text(),/UniqueTickets\("ABAC"\)/);
 assert.equal(a.downloads[1].name,'tinytrace-ABAC.zip');assert.equal(new Uint8Array(await a.downloads[1].blob.arrayBuffer())[0],80);
});
test('native Actions prefills trace; no signing or wallet access occurs in playground',async()=>{
 const a=app();await a.click('answer');assert.match(a.el('submit-link').href,/\$help&func=Verify&trace=ABAC$/);
 assert.equal(a.el('submit-link').target,'_blank');assert.equal(a.el('trace-code').textContent,'ABAC');
 // Opening/canceling external signing has no local state callback.
 await a.click('check-replay');assert.match(a.el('replay-status').textContent,/Could not confirm/);assert.ok(!a.el('check-replay').disabled);
 const page='# Verified Double Ticket replay #1\nMoves: **`ABAC`**';
 a.context.fetch=async()=>({ok:true,json:async()=>({result:{response:{ResponseBase:{Error:null,Data:Buffer.from(page).toString('base64')}}}})});
 await a.click('check-replay');assert.match(a.el('replay-status').textContent,/available/);
 a.context.fetch=async()=>({ok:true,json:async()=>({result:{response:{ResponseBase:{Error:'missing',Data:''}}}})});
 await a.click('check-replay');assert.match(a.el('replay-status').textContent,/Could not confirm/);
});

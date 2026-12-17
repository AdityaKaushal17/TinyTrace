// Public reads only: never opens a keyring, signs, simulates or broadcasts.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseHTML} from 'linkedom';
const root=resolve(import.meta.dirname,'..');
const address='g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7';
const realmPath=`gno.land/r/${address}/tinytrace`;
const rpc='https://rpc.onyx.testnets.gno.land:443';
const webURL='https://onyx.testnets.gno.land/'+realmPath.replace('gno.land/','');
const gpasURL='https://gpas.onyx.testnets.gno.land/?path='+encodeURIComponent(realmPath);
async function get(url){const response=await fetch(url,{signal:AbortSignal.timeout(30000)});assert.ok(response.ok,`${url}: ${response.status}`);return response;}
async function json(url){return (await get(url)).json();}
async function query(endpoint,path,data=''){
 const url=new URL(endpoint+'/abci_query');url.searchParams.set('path',JSON.stringify(path));url.searchParams.set('data','0x'+Buffer.from(data).toString('hex'));
 const result=await json(url),base=result.result?.response?.ResponseBase;
 assert.ok(base,JSON.stringify(result));assert.equal(base.Error,null,JSON.stringify(base.Error));
 return {value:Buffer.from(base.Data||'','base64').toString(),height:result.result.response.Height,url:url.href};
}
async function receipt(height,hash){
 const [block,results]=await Promise.all([json(rpc+'/block?height='+height),json(rpc+'/block_results?height='+height)]);
 assert.equal(block.result.block.header.chain_id,'onyx-1');
 const txs=block.result.block.data.txs;
 const index=txs.findIndex(tx=>createHash('sha256').update(Buffer.from(tx,'base64')).digest('base64')===hash);
 assert.ok(index>=0,'Transaction hash is present in the claimed block');
 const result=results.result.results.deliver_tx[index];assert.equal(result.ResponseBase.Error,null);
 return {hash,hashHex:Buffer.from(hash,'base64').toString('hex').toUpperCase(),height,index,time:block.result.block.header.time,
   blockURL:rpc+'/block?height='+height,resultURL:rpc+'/block_results?height='+height,
   gasWanted:Number(result.GasWanted),gasUsed:Number(result.GasUsed),output:Buffer.from(result.ResponseBase.Data||'','base64').toString(),events:result.ResponseBase.Events,log:result.ResponseBase.Log};
}
const [status,deployment,verification,metadata,source,balance,account,gpas]=await Promise.all([
 json(rpc+'/status'),receipt(1928374,'q7SgS65iBK543fXt7Nps9QCKwLb4SuuNvcGzxeSZvi0='),receipt(1928431,'ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY='),
 query(rpc,'vm/qpkgmeta_json',realmPath),query(rpc,'vm/qfile',realmPath+'/tinytrace.gno'),query(rpc,'bank/balances/'+address),query(rpc,'auth/accounts/'+address),(await get(gpasURL)).text()
]);
assert.equal(status.result.node_info.network,'onyx-1');assert.equal(JSON.parse(metadata.value).status,'live');
assert.equal(source.value,readFileSync(resolve(root,'realm/tinytrace.gno'),'utf8'));
const sourceSHA256=createHash('sha256').update(source.value).digest('hex');
const idMatch=verification.output.match(/^\((\d+) int\)/);assert.ok(idMatch,'Recorded return value contains the replay ID');
const replayId=Number(idMatch[1]),replayURL=webURL+':'+replayId;
const replay=await query(rpc,'vm/qrender',realmPath+':'+replayId);
for(const text of ['Verified Double Ticket replay #'+replayId,'`ABAC`','1. Asha joins','2. Ben joins','3. Asha leaves','4. Cy joins','| Ben | #2 | #2 |','| Cy | #2 | #3 |'])assert.ok(replay.value.includes(text),text);
const {document}=parseHTML(gpas);const row=[...document.querySelectorAll('tbody tr')].find(row=>row.querySelector('td')?.textContent===realmPath);
assert.ok(row,'Exact package is listed by GPAS');const cells=[...row.querySelectorAll('td')].map(cell=>cell.textContent);assert.equal(cells[1],'passed');
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(root,'.tools/pw-browsers');
const {chromium,expect}=await import('@playwright/test');const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 assert.deepEqual(await context.cookies(),[]);assert.equal((await page.goto(replayURL)).status(),200);
 await expect(page.getByRole('heading',{name:'Verified Double Ticket replay #'+replayId,exact:true})).toBeVisible();
 await expect(page.getByRole('row',{name:'Cy #2 #3',exact:true})).toBeVisible();
 await expect(page.getByRole('row',{name:'Ben #2 #2',exact:true})).toBeVisible();
 mkdirSync(resolve(root,'docs/screenshots'),{recursive:true});
 await page.screenshot({path:resolve(root,'docs/screenshots/onyx-public-replay.png'),fullPage:true});
 const actionsURL=webURL+'$help&func=Verify&trace=ABAC';
 assert.equal((await page.goto(actionsURL)).status(),200);
 await expect(page.getByRole('textbox',{name:'trace',exact:true})).toHaveValue('ABAC');
 await expect(page.locator('code').filter({hasText:'gnokey maketx call'})).toContainText("-args $'ABAC'");
 const result={checkedAt:new Date().toISOString(),network:'onyx-1',address,keyAlias:'tinytrace-deployer-v2',realmPath,webURL,replayId,replayURL,trace:'ABAC',sourceSHA256,sourceMatches:true,package:JSON.parse(metadata.value),deployment,verification,
   gpas:{url:gpasURL,status:cells[1],verdictAt:cells[2],mode:document.querySelector('.mode strong')?.textContent},balance,account,
   replay:{...replay,anonymousHTTP:200,browser:await browser.version(),freshContext:true,walletInstalled:false,screenshot:'docs/screenshots/onyx-public-replay.png'},
   nativeActions:{url:actionsURL,anonymousHTTP:200,tracePrefilled:'ABAC',commandContainsABAC:true,executeClicked:false}};
 writeFileSync(resolve(root,'docs/onyx-verification.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({status:'PASS',replayURL,verification,gpas:result.gpas,balance:balance.value,account:account.value,sourceMatches:true},null,2));
}finally{await browser.close();}

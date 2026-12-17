// Read-only network preflight and local source staging. No wallet or signing access.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const onyx=JSON.parse(readFileSync(resolve(root,'docs/onyx-verification.json')));
const {address,realmPath,sourceSHA256}=onyx,rpc='https://rpc.gno.land:443';
assert.equal(onyx.keyAlias,'tinytrace-deployer-v2');
assert.equal(address,'g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7');
const source=readFileSync(resolve(root,'realm/tinytrace.gno'));
assert.equal(createHash('sha256').update(source).digest('hex'),sourceSHA256);
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});assert.ok(r.ok);return r.json();}
const status=await json(rpc+'/status');assert.equal(status.result.node_info.network,'gnoland-1');
const queries={};
for(const [path,data]of [['bank/balances/'+address,''],['auth/accounts/'+address,''],['auth/gasprice',''],['params/vm:p:storage_price',''],['params/vm:p:default_deposit',''],['vm/qpkgmeta_json',realmPath]]){
 const url=new URL(rpc+'/abci_query');url.searchParams.set('path',JSON.stringify(path));url.searchParams.set('data','0x'+Buffer.from(data).toString('hex'));
 const result=await json(url),base=result.result?.response?.ResponseBase;assert.ok(base);assert.equal(base.Error,null);
 queries[path]={url:url.href,value:Buffer.from(base.Data||'','base64').toString()};
}
const metadata=JSON.parse(queries['vm/qpkgmeta_json'].value);
assert.equal(metadata.status,'absent','Do not redeploy an existing or parked package');
assert.deepEqual(JSON.parse(queries['auth/gasprice'].value),{gas:'1000',price:'1ugnot'},'Gas price changed: recalculate the funding projection');
assert.equal(JSON.parse(queries['params/vm:p:storage_price'].value),'100ugnot','Storage price changed: recalculate the funding projection');
const dir=resolve(root,'.local/mainnet/realm');mkdirSync(dir,{recursive:true});
writeFileSync(resolve(dir,'tinytrace.gno'),source);writeFileSync(resolve(dir,'gnomod.toml'),`module = "${realmPath}"\ngno = "0.9"\n`);
const report={checkedAt:new Date().toISOString(),address,keyAlias:'tinytrace-deployer-v2',realmPath,sourceSHA256,chainId:'gnoland-1',rpc,
 observedHeight:status.result.sync_info.latest_block_height,readOnly:true,sourceStaged:true,queries,
 funding:{balanceUGNOT:0,basis:'empty bank balance and null account at this check',
   projectedStorageUGNOT:717700,projectedGasFeesUGNOT:20000,projectedTotalUGNOT:737700,
   projectionBasis:'Onyx account delta: 6676 deployment bytes plus 501 ABAC bytes at 100 ugnot/byte; two 10M-gas transactions at 1 ugnot/1000 gas.',
   proposedDepositCapsUGNOT:{deployment:700000,verification:100000},proposedTotalCostCapUGNOT:820000,
   requestedSponsoredUGNOT:1000000,exactMainnetCost:'UNKNOWN until an owner-approved simulation; these are projections and caps, not a quote'},
 authorization:'No mainnet signing, simulation or broadcast authorized or performed. Owner approval and sponsored funds required.'};
const coins=JSON.parse(queries['bank/balances/'+address].value);
report.funding.balanceUGNOT=coins===''?0:Number(coins.match(/^(\d+)ugnot$/)?.[1]);
assert.ok(Number.isSafeInteger(report.funding.balanceUGNOT),'Review unexpected balance denominations');
report.funding.basis='Public bank balance query; see queries';
writeFileSync(resolve(root,'docs/mainnet-preflight.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));

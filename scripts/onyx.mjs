// Explicitly Onyx-only. Password entry is handled by gnokey in the user's terminal.
// Even simulation signs a transaction: this script has no mainnet mode.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const root=resolve(import.meta.dirname,'..'), operation=process.argv[2], keyName=process.argv[3];
if(!['unsigned','simulate','deploy','verify','status'].includes(operation))throw Error('Usage: node scripts/onyx.mjs unsigned|simulate|deploy|verify|status KEY_NAME');
const cfg=JSON.parse(readFileSync(resolve(root,'.local/onyx/deployment.json')));
if(cfg.chainId!=='onyx-1'||cfg.rpc!=='https://rpc.onyx.testnets.gno.land:443')throw Error('Only the Onyx endpoint and chain ID are allowed.');
if(cfg.realmPath!==`gno.land/r/${cfg.address}/tinytrace`)throw Error('Realm path does not match the deployer address.');
const dir=resolve(root,'.local/onyx/realm'), source=readFileSync(resolve(dir,'tinytrace.gno'));
if(createHash('sha256').update(source).digest('hex')!==cfg.sourceSHA256)throw Error('Staged source changed; prepare and review again.');
if(!readFileSync(resolve(dir,'gnomod.toml'),'utf8').includes(`module = "${cfg.realmPath}"`))throw Error('Module path mismatch.');
const binary=process.env.GNOKEY||resolve(root,'.tools/bin/gnokey');
if(operation==='status') {
 const r=spawnSync(binary,['query','bank/balances/'+cfg.address,'-remote',cfg.rpc],{stdio:'inherit'});
 console.log('GPAS:',cfg.gpasURL,'\nRealm:',cfg.webURL);process.exit(r.status??1);
}
if(!keyName)throw Error('Supply the local key name; never a password or private key.');
if(keyName === 'tinytrace-deployer' || keyName !== cfg.keyAlias)throw Error('Only the approved replacement key alias is allowed.');
const keys=spawnSync(binary,['list'],{encoding:'utf8'});
if(keys.status!==0)throw Error('Cannot read the local public key list.');
const entry=keys.stdout.split('\n').find(line=>line.includes(`. ${keyName} (`));
if(!entry || !entry.includes(cfg.address))throw Error('Selected key does not match the reviewed deployer address.');
const live=await (await fetch(cfg.rpc+'/status')).json();
if(live.result?.node_info?.network!=='onyx-1')throw Error('Remote chain identity mismatch.');
if(['simulate','deploy','unsigned'].includes(operation)) {
 const url=new URL(cfg.rpc+'/abci_query');url.searchParams.set('path','"vm/qpkgmeta_json"');url.searchParams.set('data','0x'+Buffer.from(cfg.realmPath).toString('hex'));
 const response=await fetch(url);if(!response.ok)throw Error('Package-conflict preflight failed: RPC unavailable.');
 const payload=await response.json(), base=payload.result?.response?.ResponseBase;
 if(!base)throw Error('Unexpected RPC response during package-conflict preflight.');
 if(base.Error)throw Error('Package metadata preflight failed: '+JSON.stringify(base.Error));
 const metadata=JSON.parse(Buffer.from(base.Data,'base64').toString());
 if(metadata.status!=='absent')throw Error('This path is already submitted ('+metadata.status+'). Verify its source/GPAS status instead of redeploying.');
}
const fees=['-gas-wanted','10000000','-gas-fee','100000ugnot','-max-deposit','10000000ugnot'];
const args=operation==='verify'?['maketx','call','-pkgpath',cfg.realmPath,'-func','Verify','-args','ABAC']:['maketx','addpkg','-pkgpath',cfg.realmPath,'-pkgdir',dir];
args.push(...fees,'-chainid','onyx-1','-remote',cfg.rpc);
if(operation==='unsigned')args.push('-broadcast=false');
if(operation==='simulate')args.push('-simulate','only');
args.push(keyName);
console.log(`${operation}: ${cfg.realmPath} on onyx-1. No mainnet operation is supported.`);
const result=spawnSync(binary,args,{stdio:'inherit'});process.exit(result.status??1);

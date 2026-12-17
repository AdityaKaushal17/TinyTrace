// Prepare source and public metadata only. This script never signs or broadcasts.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const root=resolve(import.meta.dirname,'..');
const address=process.argv[2];
const keyAlias=process.argv[3] || 'tinytrace-deployer-v2';
if (keyAlias === 'tinytrace-deployer' || !/^[A-Za-z0-9_-]+$/.test(keyAlias)) throw Error('Use the approved replacement key alias; the original deployer is revoked.');
function validAddress(value) {
 if(typeof value!=='string' || !/^g1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$/.test(value))return false;
 const chars='qpzry9x8gf2tvdw0s3jn54khce6mua7l', generators=[0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3];
 let chk=1;
 for(const v of [3,0,7,...[...value.slice(2)].map(c=>chars.indexOf(c))]) {
  const top=chk>>>25;chk=((chk&0x1ffffff)<<5)^v;
  for(let i=0;i<5;i++)if((top>>>i)&1)chk^=generators[i];
 }
 return (chk>>>0)===1;
}
if(!validAddress(address))throw Error('Usage: node scripts/prepare-onyx.mjs YOUR_PUBLIC_G1_ADDRESS (valid bech32 checksum required)');
const gnoRoot=process.env.GNOROOT||resolve(root,'.tools/gno-1.9.0');
const fixtureSource=readFileSync(resolve(gnoRoot,'gno.land/pkg/integration/node_testing.go'),'utf8');
if(fixtureSource.includes('"'+address+'"'))throw Error('Refusing the public Gno development identity. Use a dedicated wallet you control.');
const realmPath=`gno.land/r/${address}/tinytrace`, dir=resolve(root,'.local/onyx/realm');
const existing=resolve(root,'.local/onyx/deployment.json');
try {const previous=JSON.parse(readFileSync(existing));if(previous.address!==address)throw Error('A different deployer is already staged. Review .local/onyx before changing ownership.');}
catch(e){if(e.code!=='ENOENT')throw e;}
mkdirSync(dir,{recursive:true});
const source=readFileSync(resolve(root,'realm/tinytrace.gno'),'utf8');
writeFileSync(resolve(dir,'tinytrace.gno'),source);
writeFileSync(resolve(dir,'gnomod.toml'),`module = "${realmPath}"\ngno = "0.9"\n`);
const check=spawnSync(process.env.GNO||resolve(root,'.tools/bin/gno'),['lint','.'],{cwd:dir,encoding:'utf8',env:{...process.env,GNOROOT:gnoRoot}});
if(check.error)throw check.error;if(check.status!==0)throw Error(check.stdout+check.stderr);
const metadata={address,keyAlias,realmPath,chainId:'onyx-1',rpc:'https://rpc.onyx.testnets.gno.land:443',webURL:`https://onyx.testnets.gno.land/r/${address}/tinytrace`,gpasURL:`https://gpas.onyx.testnets.gno.land/?path=${encodeURIComponent(realmPath)}`,sourceSHA256:createHash('sha256').update(source).digest('hex'),status:'prepared; not signed or deployed'};
writeFileSync(existing,JSON.stringify(metadata,null,2)+'\n');
console.log(JSON.stringify(metadata,null,2));
console.log('Next: fund this PUBLIC address at https://faucet.gno.land/ on Onyx. Then run node scripts/onyx.mjs simulate YOUR_KEY_NAME in your terminal.');

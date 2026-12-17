import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import queue from '../site/queue.js';
import zipFiles from '../site/zip.js';
const root=resolve(import.meta.dirname,'..');
mkdirSync(resolve(root,'.cache'),{recursive:true});
const dir=mkdtempSync(resolve(root,'.cache/regression-'));
const zip=resolve(dir,'tinytrace-ABAC.zip');
writeFileSync(zip,zipFiles(queue.exportFiles('ABAC')));
const unpack=spawnSync('unzip',['-q',zip,'-d',dir],{encoding:'utf8'});
if(unpack.error)throw unpack.error;
assert.equal(unpack.status,0,unpack.stderr);
const originalTest=readFileSync(resolve(dir,'original/queue_test.gno'));
assert.deepEqual(originalTest,readFileSync(resolve(dir,'fixed/queue_test.gno')));
const hash=createHash('sha256').update(originalTest).digest('hex');
const results={};
for(const version of ['original','fixed']) {
 const result=spawnSync(process.env.GNO||resolve(root,'.tools/bin/gno'),['test','-v','.'],{
  cwd:resolve(dir,version),encoding:'utf8',env:{...process.env,GNOROOT:process.env.GNOROOT||resolve(root,'.tools/gno-1.9.0')}
 });
 if(result.error)throw result.error;
 console.log(`\n${version.toUpperCase()} · same queue_test.gno · SHA-256 ${hash}\n${result.stdout}${result.stderr}`);
 if(version==='fixed')assert.equal(result.status,0,'The fixed queue must pass');
 else {assert.notEqual(result.status,0,'The original must fail');assert.match(result.stdout+result.stderr,/duplicate active ticket for ABAC/);assert.match(result.stdout+result.stderr,/0 build errors/);}
 results[version]={exitCode:result.status,output:result.stdout+result.stderr};
}
mkdirSync(resolve(root,'docs'),{recursive:true});
writeFileSync(resolve(root,'docs/regression.json'),JSON.stringify({checkedAt:new Date().toISOString(),trace:'ABAC',archiveValidated:true,testSHA256:hash,identicalTests:true,...results},null,2)+'\n');
console.log('Verified downloaded ZIP: byte-identical regression fails on original and passes on fixed.');

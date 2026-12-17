import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const root = resolve(import.meta.dirname, '..');
const key = process.env.GNOKEY || resolve(root, '.tools/bin/gnokey');
const home = resolve(root, '.local/dev');
const rpc = 'http://127.0.0.1:26657';
const web = 'http://127.0.0.1:8888';
const realm = 'gno.land/r/demo/tinytrace';
async function query(path, data) {
  const url = new URL(rpc + '/abci_query');
  url.searchParams.set('path', JSON.stringify(path));
  url.searchParams.set('data', '0x' + Buffer.from(data).toString('hex'));
  const payload = await (await fetch(url)).json();
  const base = payload.result?.response?.ResponseBase;
  assert.ok(base && !base.Error, JSON.stringify(payload));
  return Buffer.from(base.Data || '', 'base64').toString();
}
const statusResponse = await fetch(rpc + '/status');
const status = await statusResponse.json();
assert.equal(status.result.node_info.network, 'dev', 'Refusing to sign for any non-dev chain');
mkdirSync(home, {recursive: true});
const run = (args, input='\n') => {
  const r = spawnSync(key, args, {encoding:'utf8', input, cwd:root});
  if (r.error) throw r.error;
  return {...r, text:r.stdout + r.stderr};
};
const keys = run(['list', '-home', home]);
assert.equal(keys.status, 0, keys.text);
if (!keys.text.includes('tinytrace-local')) {
  // Public Gno integration fixture, never a deployer. This is NOT a secret.
  const fixtureSource = readFileSync(resolve(process.env.GNOROOT || resolve(root,'.tools/gno-1.9.0'),'gno.land/pkg/integration/node_testing.go'),'utf8');
  const fixture = fixtureSource.match(/DefaultAccount_Seed\s*=\s*"([^"]+)"/)?.[1];
  assert.ok(fixture, 'Installed Gno integration fixture not found');
  const added = run(['add','-home',home,'-recover','-nobackup','-insecure-password-stdin','tinytrace-local'], fixture + '\n\n');
  assert.equal(added.status, 0, added.text);
}
const call = (trace, simulate='test') => run(['maketx','call','-home',home,'-insecure-password-stdin',
  '-pkgpath',realm,'-func','Verify','-args',trace,'-simulate',simulate,
  '-gas-fee','1000000ugnot','-gas-wanted','10000000','-chainid','dev','-remote',rpc,'tinytrace-local']);
const valid = call('ABAC');
assert.equal(valid.status, 0, valid.text);
const id = Number(valid.text.match(/\((\d+) int\)/)?.[1]);
assert.ok(id > 0, valid.text);
const storageBefore = await query('vm/qstorage', realm);
const repeat = call('ABAC');
assert.equal(repeat.status, 0, repeat.text);
assert.match(repeat.text, new RegExp(`\\(${id} int\\)`));
assert.match(repeat.text, /EVENTS:\s+\[\]/);
assert.equal(await query('vm/qstorage', realm), storageBefore);
const invalid = call('ABA', 'skip'); // Force actual execution rejection on this disposable chain.
assert.notEqual(invalid.status, 0);
assert.match(invalid.text, /trace has no duplicate ticket/);
assert.match(invalid.text, /HEIGHT:\s+[1-9]/);
const trailing = call('ABACA');
assert.notEqual(trailing.status, 0);
assert.match(trailing.text, /trace must end at the first duplicate ticket/);
assert.equal(await query('vm/qstorage', realm), storageBefore);
assert.equal(await query('vm/qfile', realm + '/tinytrace.gno'), readFileSync(resolve(root,'realm/tinytrace.gno'),'utf8'));
const replayURL = web + '/r/demo/tinytrace:' + id;
// fetch sends no wallet information, cookies, authorization, or signatures.
const page = await fetch(replayURL);
assert.equal(page.status, 200);
const html = await page.text();
for (const expected of ['ABAC','Asha joins','Ben joins','Asha leaves','Cy joins','No wallet is needed']) assert.ok(html.includes(expected), expected);
assert.match(html, /<td>Ben<\/td>\s*<td>#2<\/td>\s*<td>#2<\/td>/);
assert.match(html, /<td>Cy<\/td>\s*<td>#2<\/td>\s*<td>#3<\/td>/);
const homeHTML = await (await fetch(web + '/r/demo/tinytrace')).text();
assert.match(homeHTML, /href="[^\"]*tinytrace:1"/);
assert.ok(homeHTML.includes('Verified traces: <strong>1</strong>'));
const actions = await (await fetch(web + '/r/demo/tinytrace$help&func=Verify&trace=ABAC')).text();
assert.match(actions, /value="ABAC"[^>]*id="func-Verify-param-0"/);
const receipt = r => ({hash:r.text.match(/TX HASH:\s+(\S+)/)?.[1], height:Number(r.text.match(/HEIGHT:\s+(\d+)/)?.[1]), exitCode:r.status});
const report = {
  checkedAt:new Date().toISOString(), network:'dev', toolchain:'v1.9.0', realmPath:realm,
  valid:{trace:'ABAC', replayId:id, ...receipt(valid)}, repeated:{sameId:true, newRecords:0, unchangedStorage:true, ...receipt(repeat)},
  rejected:{trace:'ABA', reason:'trace has no duplicate ticket', ...receipt(invalid)},
  trailingRejected:'ABACA', replayURL, anonymousHTTPStatus:page.status, nativeActionsPrefill:true,
  sourceSHA256: (await import('node:crypto')).createHash('sha256').update(readFileSync(resolve(root, 'realm/tinytrace.gno'))).digest('hex'),
  onyx:{status:'blocked: no deployer selected/funded', transaction:null, replayURL:null, gpas:'not submitted'},
  browserVisualQA:'not verified: browser automation failed during startup due to host permissions'
};
mkdirSync(resolve(root,'docs'),{recursive:true});
writeFileSync(resolve(root,'docs/verification.json'), JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));

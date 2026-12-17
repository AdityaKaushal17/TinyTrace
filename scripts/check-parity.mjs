// Compare the actual Gno VM with browser-generated expectations for every bounded trace.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,copyFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import queue from '../site/queue.js';
const root=resolve(import.meta.dirname,'..');mkdirSync(resolve(root,'.cache'),{recursive:true});
const dir=mkdtempSync(resolve(root,'.cache/parity-'));
for(const f of ['gnomod.toml','tinytrace.gno'])copyFileSync(resolve(root,'realm',f),resolve(dir,f));
let expected='',count=0;
function visit(trace){
 let state=queue.simulate('');
 for(let length=1;length<=trace.length;length++){state=queue.simulate(trace.slice(0,length));if(state.duplicate)break;}
 const old=[0,0,0],fixed=[0,0,0];for(const [i,t]of state.guests){old[i]=t.old;fixed[i]=t.fixed;}
 expected += [state.firstDuplicate,...old,...fixed].join('');count++;
 if(trace.length<8)for(const c of 'ABC')visit(trace+c);
}
visit('');assert.equal(count,9841);
const test=`package tinytrace
import ("testing"; "strconv")
const expectedParity = "${expected}"
func TestBrowserParity(t *testing.T) {
 offset := 0
 var visit func(string)
 visit = func(trace string) {
  result := replay(trace)
  actual := strconv.Itoa(result.firstDuplicate)
  for _, n := range result.original { actual += strconv.Itoa(n) }
  for _, n := range result.fixed { actual += strconv.Itoa(n) }
  want := expectedParity[offset:offset+7]
  if actual != want { t.Fatalf("trace %q: Gno=%s browser=%s", trace, actual, want) }
  offset += 7
  if len(trace) < 8 { for _, letter := range []string{"A", "B", "C"} { visit(trace+letter) } }
 }
 visit("")
 if offset != 9841*7 { t.Fatal("incomplete trace coverage") }
}
`;
writeFileSync(resolve(dir,'parity_test.gno'),test);
const run=spawnSync(process.env.GNO||resolve(root,'.tools/bin/gno'),['test','-v','.'],{cwd:dir,encoding:'utf8',env:{...process.env,GNOROOT:process.env.GNOROOT||resolve(root,'.tools/gno-1.9.0')}});
if(run.error)throw run.error;console.log(run.stdout+run.stderr);assert.equal(run.status,0);
writeFileSync(resolve(root,'docs/parity.json'),JSON.stringify({checkedAt:new Date().toISOString(),toolchain:'v1.9.0',nonemptyTraces:9840,emptyTrace:true,compared:['first duplicate position','all original tickets at stopping point','all fixed tickets at stopping point'],result:'PASS',output:run.stdout+run.stderr},null,2)+'\n');

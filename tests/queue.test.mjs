import test from 'node:test';
import assert from 'node:assert/strict';
import queue from '../site/queue.js';
const {simulate,minimize,sharedTrace,exportFiles} = queue;
test('ABAC: original Ben/Cy #2, fixed Ben #2 and Cy #3',()=>{
 const r=simulate('ABAC'); assert.equal(r.firstDuplicate,4); assert.equal(r.duplicate,2);
 assert.deepEqual([...r.guests],[[1,{old:2,fixed:2}],[2,{old:2,fixed:3}]]);
 assert.equal(r.issued,3); assert.equal(r.nextOriginal,3); assert.equal(r.nextFixed,4);
});
test('all traces shorter than four moves are non-failing',()=>{
 let level=[''];let checked=0;
 for(let n=0;n<4;n++) {for(const trace of level){assert.equal(simulate(trace).duplicate,0);checked++;}level=level.flatMap(t=>[... 'ABC'].map(c=>t+c));}
 assert.equal(checked,40);
});
test('all 9,841 bounded sequences preserve fixed-ticket uniqueness; first failure stops play',()=>{
 let count=0;
 function walk(trace){
  count++;
  try {const r=simulate(trace);const values=[...r.guests.values()].map(v=>v.fixed);assert.equal(new Set(values).size,values.length);if(r.duplicate)assert.equal(r.firstDuplicate,trace.length);}
  catch(e){assert.match(e.message,/Stop at the first duplicate/);}
  if(trace.length<8)for(const c of 'ABC')walk(trace+c);
 }
 walk('');assert.equal(count,9841);
});
test('malformed and excessive input, including trailing newline, is rejected',()=>{
 for(const s of ['ABAC\n','ABACX','abac','ÁBAC','A B','ABAC\0','AAAAAAAAA',null,7])assert.throws(()=>simulate(s));
 assert.throws(()=>simulate('ABACA'),/first duplicate/);assert.equal(simulate('ABA').duplicate,0);
});
test('minimization finds the minimum-length failing subsequence',()=>{
 assert.equal(minimize('AAAAABAC'),'ABAC');assert.equal(minimize('ABAC'),'ABAC');assert.throws(()=>minimize('ABA'));
 assert.equal(simulate('CCABAC').firstDuplicate,6);
 assert.deepEqual(queue.minimizeResult('CCABAC'),{trace:'ABAC',kept:[3,4,5,6],removed:[1,2]});
});
test('shared URL reconstructs state under a GitHub Pages subpath and rejects malformed parameters',()=>{
 assert.equal(sharedTrace('https://adityakaushal17.github.io/TinyTrace/?challenge=double-ticket-v1&trace=ABAC'),'ABAC');
 for(const q of ['trace=ABACA','trace=ABAC%0a','trace=A&trace=B','challenge=unknown','challenge=double-ticket-v1&challenge=unknown','trace=%3Cscript%3E']) assert.throws(()=>sharedTrace('https://x.test/TinyTrace/?'+q));
});
test('export is self-contained and the regression is byte-identical',()=>{
 const files=exportFiles('ABAC');assert.equal(Object.keys(files).length,7);
 assert.equal(files['original/queue_test.gno'],files['fixed/queue_test.gno']);
 assert.equal(files['original/queue.gno'].replace('patched = false','patched = true'),files['fixed/queue.gno']);
 assert.match(files['README.md'],/gno test/);assert.throws(()=>exportFiles('ABA'));
});

'use strict';
const {names, maxMoves, simulate, sourceFile, moduleFile, testFile, minimizeResult, exportFiles, sharedTrace} = TinyTrace;
const byId = id => document.getElementById(id);
const localHost = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const deployment = TinyTraceDeployment.onyx || (localHost ? TinyTraceDeployment.local : null);
let trace = '', cursor = 0, timer = null;
const message = text => { byId('action-message').textContent = text; };
function stop() { if (timer) clearInterval(timer); timer = null; byId('play').textContent = 'Play'; byId('play').setAttribute('aria-label', 'Play replay'); }
function drawTickets(guests, version, duplicate) {
  const list = byId(version);
  list.replaceChildren();
  if (!guests.size) {
    const empty = document.createElement('span'); empty.className = 'empty'; empty.textContent = 'Queue is empty'; list.append(empty);
  }
  for (const [i, entry] of guests) {
    const ticket = document.createElement('div'), bad = version === 'old' && duplicate === entry.old;
    ticket.className = 'ticket' + (bad ? ' bad' : '');
    const name = document.createElement('span'); name.textContent = names[i];
    const number = document.createElement('b'); number.textContent = '#' + entry[version];
    const label = document.createElement('small'); label.textContent = bad ? 'DUPLICATE' : 'ADMIT ONE';
    ticket.append(name, number, label); list.append(ticket);
  }
}
function render() {
  const state = simulate(trace.slice(0, cursor)), full = simulate(trace);
  const {guests, moves, duplicate} = state;
  names.forEach((name, i) => {
    const button = byId('guests').children[i];
    button.textContent = name + (guests.has(i) ? ' leaves' : ' joins');
    button.setAttribute('aria-label', name + (guests.has(i) ? ' leaves' : ' joins') + ' (keyboard ' + 'ABC'[i] + ')');
    button.className = guests.has(i) ? 'leave' : '';
    button.disabled = !!duplicate || cursor === maxMoves;
  });
  drawTickets(guests, 'old', duplicate); drawTickets(guests, 'fixed', duplicate);
  for (const version of ['old', 'fixed']) {
    byId(version + '-active').textContent = String(guests.size);
    byId(version + '-issued').textContent = String(state.issued);
    byId(version + '-next').textContent = String(version === 'old' ? state.nextOriginal : state.nextFixed);
  }
  byId('old-state').textContent = duplicate ? 'FAIL · duplicate ticket #' + duplicate : 'PASS · active tickets are unique';
  byId('old-state').className = 'machine-state' + (duplicate ? ' error' : '');
  byId('fixed-state').textContent = 'PASS · active tickets are unique';
  byId('fixed-state').className = 'machine-state success';
  byId('moves').replaceChildren(...full.moves.map((text, i) => {
    const item = document.createElement('li'), button = document.createElement('button');
    button.textContent = (i + 1) + '. ' + text; button.className = i + 1 === cursor ? 'selected' : i + 1 > cursor ? 'future' : '';
    if (i + 1 === cursor) button.setAttribute('aria-current', 'step');
    button.onclick = () => seek(i + 1); item.append(button); return item;
  }));
  if (!full.moves.length) { const item = document.createElement('li'); item.className = 'empty-history'; item.textContent = 'Your first move starts the trace.'; byId('moves').append(item); }
  byId('trace-code').textContent = trace || '—';
  byId('count').textContent = trace.length + ' / ' + maxMoves + ' moves';
  byId('timeline').max = String(trace.length); byId('timeline').value = String(cursor); byId('timeline').disabled = !trace;
  byId('position').textContent = cursor + ' / ' + trace.length;
  byId('undo').disabled = byId('reset').disabled = byId('copy').disabled = byId('share').disabled = byId('play').disabled = !trace;
  byId('previous').disabled = cursor === 0; byId('next').disabled = cursor === trace.length;
  byId('branch').hidden = cursor === trace.length;
  byId('status').className = 'status' + (duplicate ? ' win' : '');
  byId('headline').textContent = duplicate ? 'First failure · move ' + cursor + ' · duplicate #' + duplicate : cursor < trace.length ? 'Inspecting state after move ' + cursor : cursor === maxMoves ? 'Eight moves. No failure found.' : 'Every active guest has a unique ticket.';
  byId('hint').textContent = duplicate ? 'The original reused an active number. The fixed queue kept its tickets unique.' : cursor < trace.length ? 'Step through the replay, or make a new move to branch from here.' : cursor === maxMoves ? 'Undo or reset to try another sequence.' : 'Both machines receive exactly the same moves.';
  byId('failure').hidden = byId('export').hidden = !full.duplicate;
  if (full.duplicate) {
    const conflicting = [...full.guests].filter(([,t])=>t.old === full.duplicate).map(([i])=>names[i]);
    byId('failure-detail').textContent = conflicting.join(' and ') + ' both hold #' + full.duplicate + ' in the original. The fixed counter never reuses a ticket. ' + (trace.length === 4 ? 'Four moves is the shortest possible failure.' : 'Try minimizing this reproduction.');
    byId('preview').textContent = testFile(trace);
  }
  if (deployment) {
    const base = deployment.webBase + '/' + deployment.realmPath.replace(/^gno.land\//, '');
    byId('submit-link').hidden = !full.duplicate;
    byId('submit-link').href = base + '$help&func=Verify&trace=' + encodeURIComponent(trace);
  }
}
function update(next) { simulate(next); stop(); trace = next; cursor = trace.length; byId('export').open = false; byId('share-url').hidden = true; byId('minimization').hidden = true; message(''); render(); }
function seek(next) { stop(); cursor = Math.max(0, Math.min(trace.length, next)); render(); }
function move(letter) { if (!simulate(trace.slice(0,cursor)).duplicate && cursor < maxMoves) update(trace.slice(0,cursor) + letter); }
for (const letter of 'ABC') { const button = document.createElement('button'); button.type = 'button'; button.onclick = () => move(letter); byId('guests').append(button); }
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || event.target.isContentEditable) return;
  if (/^[abc]$/i.test(event.key)) { event.preventDefault(); move(event.key.toUpperCase()); }
});
byId('undo').onclick = () => update(trace.slice(0,-1)); byId('reset').onclick = () => update('');
byId('answer').onclick = () => update('ABAC'); byId('hint-button').onclick = () => { byId('hint-text').hidden = !byId('hint-text').hidden; };
byId('previous').onclick = () => seek(cursor - 1); byId('next').onclick = () => seek(cursor + 1);
byId('timeline').oninput = event => seek(Number(event.target.value)); byId('branch').onclick = () => update(trace.slice(0,cursor));
byId('jump').onclick = () => seek(simulate(trace).firstDuplicate);
byId('play').onclick = () => {
  if (timer) { stop(); return; }
  if (cursor === trace.length) cursor = 0;
  render(); byId('play').textContent = 'Pause'; byId('play').setAttribute('aria-label','Pause replay');
  timer = setInterval(() => { cursor++; render(); if (cursor === trace.length) stop(); },700);
};
byId('minimize').onclick = () => {
  const previous = trace, result = minimizeResult(trace); update(result.trace);
  byId('before-trace').replaceChildren(...[...previous].map((letter, i) => {
    const move = document.createElement(result.removed.includes(i + 1) ? 'del' : 'span');
    move.textContent = letter; move.title = 'Move ' + (i + 1) + (result.removed.includes(i + 1) ? ' removed' : ' kept');
    return move;
  }));
  byId('after-trace').textContent = result.trace;
  byId('reduction').textContent = result.removed.length ? previous.length + ' → ' + result.trace.length + ' moves · ' + result.removed.length + ' removed (' + Math.round(result.removed.length / previous.length * 100) + '%)' : 'Already minimal · ' + result.trace.length + ' moves';
  byId('removed-moves').textContent = result.removed.length ? 'Removed original moves ' + result.removed.join(', ') + '. The duplicate is still the final move.' : 'No moves can be removed while preserving a valid failure.';
  byId('minimization').hidden = false;
  message(previous === result.trace ? trace + ' is already a minimum-length failing subsequence.' : previous + ' → ' + trace + ': minimum-length failing subsequence (' + trace.length + ' moves).');
};
byId('long-example').onclick = () => { update('AAAAABAC'); message('Eight-move example loaded. Minimize it to remove the unnecessary moves.'); };
async function copyText(text, success) {
  byId('share-url').value = text; byId('share-url').hidden = false;
  try { await navigator.clipboard.writeText(text); message(success); }
  catch { byId('share-url').focus(); byId('share-url').select(); message('Clipboard unavailable. Copy the selected text above.'); }
}
byId('copy').onclick = () => copyText(trace,'Trace copied.');
byId('share').onclick = () => {
  const url = new URL(location.href); url.search = ''; url.hash = '';
  url.searchParams.set('challenge','double-ticket-v1'); url.searchParams.set('trace',trace);
  return copyText(url.href, location.protocol === 'file:' ? 'Local file preview link copied. Serve or publish the site to share it with other people.' : 'Preview link copied. This reconstructs the moves; it is not an on-chain verification.');
};
function save(name,data,type='text/plain;charset=utf-8') {
  const url=URL.createObjectURL(new Blob([data],{type})), link=document.createElement('a');
  link.href=url; link.download=name; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
byId('source').onclick = () => save('queue.gno',sourceFile); byId('test').onclick = () => save('queue_test.gno',testFile(trace)); byId('module').onclick = () => save('gnomod.toml',moduleFile);
byId('copy-test').onclick = () => copyText(testFile(trace), 'Regression test copied.');
byId('download').onclick = () => { save('tinytrace-'+trace+'.zip',TinyTraceZip(exportFiles(trace)),'application/zip'); message('Regression package downloaded. Run gno test . in original/ and fixed/.'); };
if (TinyTraceDeployment.repositoryURL) byId('github-link').href = TinyTraceDeployment.repositoryURL;
if (deployment) {
  const isOnyx = !!TinyTraceDeployment.onyx, base = deployment.webBase + '/' + deployment.realmPath.replace(/^gno.land\//,'');
  byId('network-label').textContent = isOnyx ? 'Onyx · testnet' : 'Local chain · dev';
  byId('replay-link').href=base+':'+deployment.replayId; byId('replay-link').target='_blank'; byId('replay-link').rel='noopener';
  byId('submit-link').target='_blank'; byId('submit-link').rel='noopener';
  byId('replay-link').textContent=isOnyx?'Read verified Onyx replay':'Read verified local replay'; byId('replay-link').hidden=false;
  if(isOnyx){
    const hero=byId('hero-replay');hero.href=byId('replay-link').href;hero.target='_blank';hero.rel='noopener';hero.hidden=false;
    const receipt=byId('receipt-link');receipt.href=deployment.rpcBase+'/block_results?height='+deployment.height;receipt.target='_blank';receipt.rel='noopener';receipt.hidden=false;
  }
  byId('check-replay').hidden=false;
  byId('deployment-status').textContent=isOnyx?'ABAC recorded on Onyx · replay #'+deployment.replayId+' · block '+deployment.height+' · GPAS '+deployment.gpasStatus+'. No wallet needed to read.':'ABAC verified on the disposable local chain. Start gnodev and run the local check to recreate it.';
  byId('check-replay').onclick=async()=>{
    const button=byId('check-replay'); button.disabled=true; byId('replay-status').textContent='Checking the recorded replay…';
    try {
      const url=new URL(deployment.rpcBase+'/abci_query'); url.searchParams.set('path','"vm/qrender"');
      url.searchParams.set('data','0x'+Array.from(new TextEncoder().encode(deployment.realmPath+':'+deployment.replayId),b=>b.toString(16).padStart(2,'0')).join(''));
      const response=await fetch(url,{signal:AbortSignal.timeout(8000),credentials:'omit'});
      if(!response.ok) throw new Error('network');
      const payload=await response.json(), base=payload.result?.response?.ResponseBase;
      if(payload.error || !base || base.Error || !base.Data) throw new Error('rpc');
      const text=new TextDecoder().decode(Uint8Array.from(atob(base.Data),c=>c.charCodeAt(0)));
      if(!text.includes('Verified Double Ticket replay #'+deployment.replayId) || !text.includes('`ABAC`')) throw new Error('missing');
      byId('replay-status').textContent='Recorded ABAC replay is available. Read without a wallet.';
    } catch { byId('replay-status').textContent='Could not confirm the replay. Check the connection'+(isOnyx?' and try again.':', start the local chain, and run the local check.'); }
    finally {button.disabled=false;}
  };
}
try { trace=sharedTrace(location.href); cursor=trace.length; }
catch(error) { byId('link-error').hidden=false; byId('link-error').textContent='Invalid preview link: '+error.message+' Started a fresh puzzle.'; }
render();

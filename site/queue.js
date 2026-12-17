/* Shared by the playable page and the export verification; no dependencies. */
(function (root) {
  'use strict';
  const names = ['Asha', 'Ben', 'Cy'];
  const maxMoves = 8;
  function simulate(sequence) {
    if (typeof sequence !== 'string' || sequence.length > maxMoves || /[^ABC]/.test(sequence)) throw new Error('Use at most eight A, B, or C moves.');
    const guests = new Map();
    const moves = [];
    let issued = 0, duplicate = 0, firstDuplicate = 0;
    for (const letter of sequence) {
      if (duplicate) throw new Error('Stop at the first duplicate.');
      const index = 'ABC'.indexOf(letter);
      if (guests.has(index)) {
        guests.delete(index);
        moves.push(names[index] + ' leaves');
      } else {
        issued++;
        const old = guests.size + 1;
        if ([...guests.values()].some(ticket => ticket.old === old)) {
          duplicate = old;
          firstDuplicate = moves.length + 1;
        }
        guests.set(index, {old, fixed: issued});
        moves.push(names[index] + ' joins');
      }
    }
    return {guests, moves, duplicate, firstDuplicate, issued,
      nextOriginal: guests.size + 1, nextFixed: issued + 1};
  }
  const sourceFile = `package queue

const patched = false

// A, B and C toggle membership in the queue.
func UniqueTickets(trace string) bool {
    var tickets [3]int
    active, issued := 0, 0
    for _, guest := range trace {
        if guest < 'A' || guest > 'C' {
            panic("unknown guest")
        }
        slot := int(guest - 'A')
        if tickets[slot] != 0 {
            tickets[slot] = 0
            active--
            continue
        }
        issued++
        active++
        next := active
        if patched {
            next = issued
        }
        for _, number := range tickets {
            if number == next {
                return false
            }
        }
        tickets[slot] = next
    }
    return true
}
`;
  const moduleFile = 'module = "gno.land/p/demo/tinytrace_regression"\ngno = "0.9"\n';
  function testFile(trace) {
    if (!simulate(trace).duplicate) throw new Error('Find a duplicate before exporting a regression.');
    return `package queue

import "testing"

func TestUniqueTickets(t *testing.T) {
    if !UniqueTickets("${trace}") {
        t.Fatal("duplicate active ticket for ${trace}")
    }
}
`;
  }
  // At most 2^8 subsequences, ordered by length. This is a minimum-length
  // subsequence of this trace, not a claim about every possible challenge.
  function minimizeResult(trace) {
    if (!simulate(trace).duplicate) throw new Error('Find a duplicate first.');
    for (let length = 1; length <= trace.length; length++) {
      for (let mask = 1; mask < 2 ** trace.length; mask++) {
        const candidate = [...trace].filter((_, i) => mask & (1 << i)).join('');
        if (candidate.length !== length) continue;
        try {
          if (simulate(candidate).duplicate) return {
            trace: candidate,
            kept: [...trace].map((_, i) => i + 1).filter(i => mask & (1 << (i - 1))),
            removed: [...trace].map((_, i) => i + 1).filter(i => !(mask & (1 << (i - 1))))
          };
        } catch {}
      }
    }
    throw new Error('No failing subsequence found.');
  }
  function minimize(trace) { return minimizeResult(trace).trace; }
  function exportFiles(trace) {
    const test = testFile(trace);
    return {
      'README.md': `# TinyTrace regression: ${trace}\n\nExpected: every active guest has a unique ticket.\nObserved: the original queue duplicates an active ticket on move ${trace.length}.\n\nWith Gno installed, run:\n\n    cd original\n    gno test .\n\nThis must FAIL with "duplicate active ticket for ${trace}". Then:\n\n    cd ../fixed\n    gno test .\n\nThis must PASS. The test files are byte-identical. Only patched changes from false to true.\nThe fix uses a monotonically increasing counter.\n\nMinimum-length failing subsequence of your trace: ${minimize(trace)}.\nABAC: Ben #2 / Cy #2 in the original; Ben #2 / Cy #3 in the fixed queue.\n`,
      'original/gnomod.toml': moduleFile, 'original/queue.gno': sourceFile, 'original/queue_test.gno': test,
      'fixed/gnomod.toml': moduleFile, 'fixed/queue.gno': sourceFile.replace('patched = false', 'patched = true'), 'fixed/queue_test.gno': test
    };
  }
  function sharedTrace(url) {
    const params = new URL(url).searchParams;
    if (params.getAll('challenge').length > 1) throw new Error('This link contains more than one challenge.');
    if (params.has('challenge') && params.get('challenge') !== 'double-ticket-v1') throw new Error('Unsupported challenge in this link.');
    if (params.getAll('trace').length > 1) throw new Error('This link contains more than one trace.');
    const trace = params.get('trace') || '';
    simulate(trace);
    return trace;
  }
  const api = {names, maxMoves, simulate, sourceFile, moduleFile, testFile, minimize, minimizeResult, exportFiles, sharedTrace};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TinyTrace = api;
})(globalThis);

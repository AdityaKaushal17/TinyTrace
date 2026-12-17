package tinytrace

import (
	"strings"
	"testing"
)

func TestReplay(t *testing.T) {
	for _, trace := range []string{"ABAC", "BABC", "CACB", "AAAAABAC"} {
		if Replay(trace) != len(trace) {
			t.Fatalf("expected duplicate on final move: %q", trace)
		}
	}
	for _, trace := range []string{"", "ABA", "ABC", "ABACX", "abac", "AB AC", "ABAC\n", "ÁBAC", "AAAAAAAAA"} {
		if Replay(trace) != 0 {
			t.Fatalf("invalid or duplicate-free trace: %q", trace)
		}
	}
	if Replay("ABACA") != 4 {
		t.Fatal("must stop at the first duplicate even if a later move removes it")
	}
	r := replay("ABAC")
	if r.original != [3]int{0, 2, 2} || r.fixed != [3]int{0, 2, 3} {
		t.Fatal("ABAC must leave Ben #2 and Cy #2 / #3")
	}
}

func TestVerifyAndRender(cur realm, t *testing.T) {
	solutions = nil
	recorded = make(map[string]int)
	if Verify(cross(cur), "ABAC") != 1 || Verify(cross(cur), "ABAC") != 1 || len(solutions) != 1 {
		t.Fatal("repeat submissions must return the same ID without a new record")
	}
	if Verify(cross(cur), "BABC") != 2 {
		t.Fatal("new trace must receive the next ID")
	}
	page := Render("1")
	for _, want := range []string{"ABAC", "1. Asha joins", "2. Ben joins", "3. Asha leaves", "4. Cy joins", "| Ben | #2 | #2 |", "| Cy | #2 | #3 |", "No wallet"} {
		if !strings.Contains(page, want) {
			t.Fatalf("replay missing %q", want)
		}
	}
	for _, path := range []string{"0", "-1", "3", "nope", "999999999999999999999999"} {
		if !strings.Contains(Render(path), "Replay unavailable") {
			t.Fatalf("invalid replay path accepted: %q", path)
		}
	}
	if !strings.Contains(Render(""), "Replay #1") || len(solutions) != 2 {
		t.Fatal("public rendering must link replays without modifying state")
	}
}

func TestVerifyRejects(cur realm, t *testing.T) {
	solutions = nil
	recorded = make(map[string]int)
	for _, trace := range []string{"", "ABA", "ABC", "ABACX", "abac", "AB AC", "ABAC\n", "ÁBAC", "AAAAAAAAA", "ABACA", "ABACABAC", "AAAAABACAA"} {
		caught := revive(func() { Verify(cross(cur), trace) })
		if caught == nil {
			t.Fatalf("expected rejection: %q", trace)
		}
		if len(solutions) != 0 || len(recorded) != 0 {
			t.Fatal("rejection must not create a record")
		}
	}
}

func TestBoundaryAndPersistence(cur realm, t *testing.T) {
	solutions = nil
	recorded = make(map[string]int)
	if Verify(cross(cur), "AAAAABAC") != 1 {
		t.Fatal("eight-move boundary must be accepted")
	}
	before := Render("1")
	cases := []struct{ trace, reason string }{
		{"", "submit between 1 and 8 moves"},
		{"AAAAAABAC", "submit between 1 and 8 moves"},
		{"ABAC\n", "moves must contain only A, B, or C"},
		{"ABA", "trace has no duplicate ticket"},
		{"ABACA", "trace must end at the first duplicate ticket"},
	}
	for _, tc := range cases {
		caught := revive(func() { Verify(cross(cur), tc.trace) })
		if caught != tc.reason {
			t.Fatalf("%q: got %v, want %q", tc.trace, caught, tc.reason)
		}
		if len(solutions) != 1 || len(recorded) != 1 || Render("1") != before {
			t.Fatal("invalid submission changed existing replay state")
		}
	}
}

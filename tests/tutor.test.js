const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../tutor/engine");
const answer = (s, value = T.model(T.current(s))) => {
  s.draft = value;
  T.submit(s);
};
function round(s) {
  for (let i = 0; i < 4; i++) answer(s);
}
function guided(s) {
  T.practice(s, T.weakest(s)[0]);
  for (const id of s.order) {
    answer(s);
    T.advance(s, 100);
  }
  assert.equal(s.phase, "wait");
}
test("all 12 lessons are represented, variants match and partial phrases fail", () => {
  const ids = new Set();
  T.groups.forEach((group, i) => {
    for (const item of [...group.items, T.final[i]]) {
      ids.add(item[0]);
      for (const a of item[3].split("|"))
        assert.equal(T.check(i, item, a), "yes");
      for (const a of ["Ayer", "No " + T.model(item), "un", ""])
        assert.equal(T.check(i, item, a), "unmatched");
    }
  });
  assert.deepEqual(
    [...ids].sort(),
    Array.from({ length: 12 }, (_, i) => 62 + i),
  );
});
test("speaker, idiomatic variants, accent feedback and unit 62 transfer", () => {
  const first = T.groups[0].items[0];
  assert.equal(T.check(0, first, "Yo aparté un cuarto."), "yes");
  assert.equal(T.check(0, first, "Reservó una habitación."), "unmatched");
  assert.equal(T.check(0, first, "Reserve una habitacion."), "accent");
  const u = {
    id: 62,
    model: "Ayer reservé una habitación y compré un boleto.",
  };
  for (const a of [
    "ayer",
    "ayer reservo una habitación y compro un boleto",
    "Ayer reservé una habitación",
    "Ayer no reservé una habitación y compré un boleto.",
  ])
    assert.equal(T.transfer(u, a), false);
  assert.equal(T.transfer(u, "Ayer visité un museo."), true);
  assert.equal(T.transfer(u, u.model), true);
  assert.equal(T.transfer(u, "Yo fui al museo ayer."), true);
  assert.equal(T.transfer(u, "Ayer fui al museo y no"), false);
});
test("weakest first, optional override, hinted answers and fresh retry", () => {
  const s = T.blank();
  answer(s);
  T.submit(s, true);
  answer(s);
  answer(s);
  assert.equal(T.weakest(s)[0], 1);
  T.practice(s, 3);
  assert.equal(T.index(s), 3);
  answer(s, "Ayer");
  assert.equal(s.turn, "hint");
  answer(s, "ayer");
  assert.equal(s.turn, "shown");
  const item = T.current(s);
  T.advance(s);
  assert.notEqual(item, T.current(s));
  answer(s);
  T.advance(s);
  assert.equal(s.skills[3].streak, 1);
  assert.equal(s.skills[3].models, 1);
  assert.equal(s.skills[3].assisted, 1);
  assert.equal(T.level(s.skills[3]), 3);
});
test("delayed evidence, final challenge and recovery after a lapse", () => {
  const s = T.blank();
  round(s);
  assert.equal(s.phase, "map");
  T.challenge(s);
  assert.equal(s.phase, "map");
  guided(s);
  T.review(s, 100 + 86400000 - 1);
  assert.equal(s.phase, "wait");
  T.review(s, s.due);
  assert.equal(s.phase, "review");
  round(s);
  assert.ok(s.skills.every((k) => T.level(k) === 4));
  T.challenge(s);
  T.submit(s, true);
  for (let i = 0; i < 3; i++) answer(s);
  assert.equal(s.phase, "map");
  assert.equal(T.level(s.skills[1]), 3);
  guided(s);
  T.review(s, s.due);
  round(s);
  T.challenge(s);
  round(s);
  assert.equal(s.phase, "complete");
  assert.ok(s.skills.every((k) => T.level(k) === 5));
});
test("independent misses demote the pattern and guided successes never certify it", () => {
  const s = T.blank();
  round(s);
  guided(s);
  T.review(s, s.due);
  const i = T.index(s);
  T.submit(s, true);
  for (let n = 1; n < 4; n++) answer(s);
  assert.equal(T.level(s.skills[i]), 2);
  guided(s);
  assert.equal(s.skills[i].streak, 0);
});

// Exercise the actual app serializers with an isolated synthetic account.
// No client, network calls or database credentials are used.
test("cloud records preserve tutor, legacy lessons and other labs independently", () => {
  const fs = require("node:fs");
  const html = fs.readFileSync(
    require("node:path").resolve(__dirname, "../index.html"),
    "utf8",
  );
  const source = html.slice(
    html.indexOf("function records(state)"),
    html.indexOf("let uid=null,busy=false"),
  );
  const { records, assemble } = new Function(
    source + ";return {records,assemble}",
  )();
  const state = {
    progress: { 62: { attempts: 3 } },
    sessions: { 62: { step: 5 } },
    labs: { past: { set: 1 }, tutor: T.blank() },
    activeTab: "tutor",
    last: 61,
    lastUnitId: 62,
  };
  state.labs.tutor.draft = "Ayer reservé";
  const rows = records(state);
  assert.equal(rows["lab:tutor"].value.draft, "Ayer reservé");
  assert.deepEqual(assemble({}, JSON.parse(JSON.stringify(rows))), state);
  const old = assemble(state, { "lab:past": { value: { set: 0 } } });
  assert.equal(old.labs.tutor.draft, "Ayer reservé");
  assert.equal(old.labs.past.set, 0);
  assert.ok(!Object.hasOwn(records({ labs: {} }), "lab:tutor"));
});

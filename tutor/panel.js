// The existing course owns navigation, speech settings and profile storage.
function makeTutorPanel({ root, read, write, speak, visit }) {
  const T = TravelTutor;
  const labels = {
    placement: "First check",
    coach: "Guided practice",
    review: "Delayed check",
    challenge: "Mixed challenge",
  };
  const levels = [
    "New",
    "Needs review",
    "With practice",
    "One check",
    "Independent",
    "Mixed challenge",
  ];
  const feedback = {
    yes: "Matched",
    accent: "Check the accent",
    unmatched: "Compare wording",
    skipped: "Skipped",
  };
  const get = (id) => root.querySelector("#tt-" + id);
  const on = (id, fn) => {
    get(id).onclick = fn;
  };
  const button = (id, label, primary = false) =>
    '<button type="button" class="btn' +
    (primary ? " primary" : "") +
    '" id="tt-' +
    id +
    '">' +
    label +
    "</button>";
  const escape = (value) =>
    String(value).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
  let s;
  function draw(focus = true) {
    const q = ["placement", "review", "challenge", "coach"].includes(s.phase);
    root.innerHTML = `<div class="tt-layout">
      <div class="card tt-main">
        <div class="tt-head"><span class="ey">Socratic Tutor · Past tense</span>
          <span class="tt-marker">${q ? labels[s.phase] + " · " + (s.pos + 1) + " / " + s.order.length : "Your session"}</span>
        </div>
        <div id="tt-body" aria-live="polite"></div>
      </div>
      <aside class="card tt-side"><h3>Conversation skills</h3><div id="tt-skills"></div>
        <p class="tt-small">A first success is provisional. Use the pattern again after 24 hours to earn 4/5. Pass a mixed challenge to reach 5/5.</p>
        <details><summary>How scoring works</summary>
          <p>0 is new, 1 needs review and 2 means you solved a practice prompt. A single independent match earns 3. A missed review lowers your current level. These levels describe written practice here, not overall fluency.</p>
          <p>The tutor checks a set of written replies. Other natural phrases can be valid. Compare them with the model after a round. Hints and examples stay out of independent scores.</p>
        </details>
        <button type="button" class="tt-link" id="tt-reset">Restart tutor</button>
      </aside></div>`;
    // During a blind round, keep the map frozen until all answers are in.
    const visible = q && s.phase !== "coach" ? s.before : s.skills;
    get("skills").innerHTML = T.groups
      .map((g, i) => {
        const value = visible ? T.level(visible[i]) : 0;
        return `<div class="tt-skill"><div><b>${g.title}</b><strong>${value}/5</strong></div>
        <div class="tt-meter"><i style="width:${value * 20}%"></i></div><small>${levels[value]}</small></div>`;
      })
      .join("");
    on("reset", () => {
      if (
        confirm(
          "Restart only the Socratic Tutor? Your Guided Loop lessons and review dates will stay saved.",
        )
      ) {
        s = T.blank();
        commit();
      }
    });
    if (q) question();
    else report();
    if (focus) {
      const heading = root.querySelector("h2");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (root.getBoundingClientRect().top < 0)
        root.scrollIntoView({ block: "start" });
    }
  }
  function commit() {
    write(s);
    draw();
  }
  function question() {
    const id = T.index(s),
      group = T.groups[id],
      item = T.current(s);
    const coach = s.phase === "coach",
      done = ["solved", "shown"].includes(s.turn);
    const cue =
      s.reason === "accent"
        ? "Your letters match. Which syllable carries the written accent?"
        : "I couldn’t match that phrasing. " + group.tip;
    get("body").innerHTML = `
      <h2>${coach ? (s.retry ? "Try a different situation" : group.title) : s.phase === "placement" ? "A friend asks about your trip" : "Tell the story from memory"}</h2>
      <p class="tt-small">${coach ? "Say your answer aloud, then type it. You can ask for the model at any time." : "Answer without notes. You’ll see feedback after all four replies."}</p>
      <div class="tt-dialog"><span class="ey">Your friend</span>
        <div lang="es">${item[1]}</div>${button("listen", "Listen")}</div>
      <form id="tt-form">
        <label for="tt-answer">${item[2]}</label>
        <input id="tt-answer" type="text" lang="es" autocomplete="off" spellcheck="false" autocorrect="off" maxlength="220" placeholder="Write a short reply in Spanish" ${done ? "readonly" : ""}>
        ${s.turn === "hint" ? '<div class="tt-hint"><b>Think it through</b><br>' + cue + "</div>" : ""}
        ${
          done
            ? `<div class="tt-model">
          <b>${s.turn === "solved" ? "Matched in practice" : "One way to say it"}</b><p lang="es">${T.model(item)}</p>
          ${group.rule}</div><div class="actions">${button("next", s.turn === "shown" && !s.retry ? "Try another situation" : "Continue", true)}
          ${button("hear", "Hear the model")}${button("unit", "Unit " + item[0])}</div>`
            : `<div class="actions"><button class="btn primary" type="submit">${coach ? "Check reply" : "Save reply"}</button>
          ${button("skip", coach ? "Show me" : "I’m unsure")}</div>`
        }
      </form>`;
    const field = get("answer");
    field.value = s.draft;
    field.oninput = () => {
      s.draft = field.value;
      write(s);
    };
    on("listen", () => speak(item[1]));
    get("form").onsubmit = (e) => {
      e.preventDefault();
      if (done) return;
      if (!field.value.trim()) {
        field.focus();
        return;
      }
      s.draft = field.value;
      T.submit(s);
      commit();
      if (s.turn === "hint") get("answer").focus();
    };
    if (done) {
      on("next", () => {
        T.advance(s);
        commit();
      });
      on("hear", () => speak(T.model(item)));
      on("unit", () => visit(item[0]));
    } else
      on("skip", () => {
        T.submit(s, true);
        commit();
      });
  }
  function conversation() {
    const focus = T.groups[T.weakest(s)[0]].title;
    const map = s.skills
      .map((k, i) => T.groups[i].title + " " + T.level(k) + "/5")
      .join(", ");
    return [
      "Coach me in conversational Mexican Spanish using the Socratic approach from Jane Street. Work on describing a trip in the preterite.",
      "My written practice so far (provisional): " +
        map +
        ". Suggested focus: " +
        focus +
        ".",
      "Start with a new situation in Mexico. Ask one short question in Spanish and wait. Avoid hints until I answer. Accept natural alternatives and ask for clarification if needed.",
      "After a miss, ask a narrower question. After two misses give one example, then retest with a different verb and place. Separate assisted work from independent recall.",
      "After four situations, ask me to tell a connected story and explain one change of subject. End with a short summary and one situation to review tomorrow.",
    ].join("\n");
  }
  function report() {
    const waiting = s.phase === "wait",
      complete = s.phase === "complete";
    const ranked = T.weakest(s),
      focus = ranked[0],
      ready = T.level(s.skills[focus]) >= 4;
    const correct = s.results.filter((x) => x.result === "yes").length;
    const due = waiting && Date.now() >= s.due;
    const title = waiting
      ? due
        ? "Your review is ready"
        : "Let the lesson settle"
      : complete
        ? "You handled all four patterns"
        : ready
          ? "Ready to combine ideas?"
          : "Choose your next conversation";
    const suggestion = waiting
      ? due
        ? "Try four fresh replies without hints."
        : "Come back after " +
          new Date(s.due).toLocaleString() +
          " for four new situations."
      : complete
        ? "Tell a 30-second story about your last trip. Switch between what you did, what your friends did and a question for your listener."
        : ready
          ? "Try a connected story with changes of subject."
          : "Start with " +
            T.groups[focus].title.toLowerCase() +
            ", or choose another focus. Practice will cover the remaining skills below 4/5.";
    get("body").innerHTML = `<h2>${title}</h2><p>${suggestion}</p>
      <div class="actions">${
        waiting
          ? button("review", due ? "Start review" : "Check availability", true)
          : complete
            ? button("loop", "Open unit 73", true)
            : ready
              ? button("final", "Start mixed challenge", true)
              : ranked
                  .map((i, n) => button("focus" + i, T.groups[i].title, !n))
                  .join("")
      }</div>
      <details class="tt-chat"><summary>Practice a real conversation in chat</summary>
        <p>Copy this prompt into a new chat or voice session. It includes the four scores and a recommended topic. Chat results stay separate.</p>
        <textarea id="tt-prompt" readonly aria-label="Conversation prompt" rows="5"></textarea>
        ${button("copy", "Copy practice prompt")}</details>
      <h3>${labels[s.previous]} · ${correct}/4 matched</h3>
      <p class="tt-small">Hints used · ${s.skills.reduce((a, k) => a + k.assisted, 0)} &nbsp; Models shown · ${s.skills.reduce((a, k) => a + k.models, 0)} &nbsp; (all practice)</p>
      ${s.results
        .map(
          (
            r,
            i,
          ) => `<details class="tt-result"><summary>${T.groups[i].title} · ${feedback[r.result]}</summary>
        <p>Your reply <b lang="es">${escape(r.answer || "—")}</b></p>
        <p>Example <b lang="es">${escape(r.model)}</b></p>
        ${button("source" + i, "Practice unit " + Number(r.source))}</details>`,
        )
        .join("")}`;
    get("prompt").value = conversation();
    on("copy", async () => {
      const field = get("prompt"),
        btn = get("copy");
      try {
        await navigator.clipboard.writeText(field.value);
        btn.textContent = "Copied";
      } catch {
        field.focus();
        field.select();
        btn.textContent = "Selected · copy with your device";
      }
    });
    if (waiting)
      on("review", () => {
        s.before = s.skills.map((k) => ({ ...k }));
        T.review(s);
        commit();
      });
    else if (complete) on("loop", () => visit(73));
    else if (ready)
      on("final", () => {
        s.before = s.skills.map((k) => ({ ...k }));
        T.challenge(s);
        commit();
      });
    else
      ranked.forEach((i) =>
        on("focus" + i, () => {
          T.practice(s, i);
          commit();
        }),
      );
    s.results.forEach((r, i) => on("source" + i, () => visit(r.source)));
  }
  return () => {
    const saved = read();
    s = saved?.version === 1 ? saved : T.blank();
    draw(false);
  };
}

// The prompts are data, never learner input. One turn = one communicative task.
// Each group starts with placement, guided practice and a fresh retry, followed
// by rotating delayed probes. The first accepted phrase is the audio model.
const TravelTutor = (() => {
  "use strict";
  const day = 86400000;
  const groups = [
    {
      title: "Tell your story",
      tip: "You are the speaker. Which ending marks one action you finished?",
      rule: "For yo, regular -ar verbs end in -é. Regular -er and -ir verbs end in -í.",
      items: [
        [
          62,
          "¿Qué hiciste ayer?",
          "Say you booked a room.",
          "Reservé una habitación.|Aparté un cuarto.|Reservé un cuarto.|Aparté una habitación.",
        ],
        [
          67,
          "¿Cómo avisaste que llegaste?",
          "Say you wrote a message.",
          "Escribí un mensaje.|Escribí un texto.",
        ],
        [
          64,
          "¿Dónde cenaste?",
          "Say you had dinner near the hotel.",
          "Cené cerca del hotel.|Cené junto al hotel.",
        ],
        [
          65,
          "¿Qué hiciste el sábado?",
          "Say you visited a museum.",
          "Visité un museo.|Fui a un museo.",
        ],
        [
          66,
          "¿Qué compraste?",
          "Say you bought some souvenirs.",
          "Compré unos recuerdos.|Compré recuerdos.|Compré algunos recuerdos.",
        ],
        [
          72,
          "¿Qué hiciste durante las vacaciones?",
          "Say you walked on the beach every day.",
          "Caminé por la playa todos los días.|Todos los días caminé por la playa.|Caminé en la playa todos los días.",
        ],
        [
          63,
          "¿Adónde viajaste?",
          "Say you traveled to Oaxaca.",
          "Viajé a Oaxaca.|Fui a Oaxaca.",
        ],
      ],
    },
    {
      title: "Speak for your group",
      tip: "You and a friend did this together. What ending includes you both?",
      rule: "For nosotros, a regular -ar verb ends in -amos in the past and present. The time in the question tells you which one.",
      items: [
        [
          68,
          "¿Cómo llegaron al hotel ayer?",
          "Say you both walked to the hotel.",
          "Caminamos hasta el hotel.|Caminamos al hotel.|Fuimos a pie al hotel.|Llegamos caminando al hotel.",
        ],
        [
          63,
          "¿Adónde viajaron el sábado?",
          "Say you both traveled to Puebla.",
          "Viajamos a Puebla.|Fuimos a Puebla.",
        ],
        [
          65,
          "¿Qué visitaron ayer?",
          "Say you both visited the market.",
          "Visitamos el mercado.|Fuimos al mercado.",
        ],
        [
          64,
          "¿Dónde cenaron anoche?",
          "Say you both had dinner downtown.",
          "Cenamos en el centro.|Cenamos en el centro de la ciudad.",
        ],
        [
          62,
          "¿Qué reservaron ayer?",
          "Say you both booked two rooms.",
          "Reservamos dos habitaciones.|Apartamos dos cuartos.|Reservamos dos cuartos.|Apartamos dos habitaciones.",
        ],
        [
          66,
          "¿Qué compraron el viernes?",
          "Say you both bought bus tickets.",
          "Compramos boletos de autobús.|Compramos boletos de camión.|Compramos boletos para el autobús.",
        ],
      ],
    },
    {
      title: "Describe other people",
      tip: "Is this one person or several? How does that change the verb ending?",
      rule: "For regular -er and -ir verbs, use -ió for one other person and -ieron for several. With -ar, use -ó and -aron.",
      items: [
        [
          69,
          "¿Dónde comieron tus amigos?",
          "Say they ate on a terrace.",
          "Comieron en una terraza.|Comieron en la terraza.",
          "plural",
        ],
        [
          71,
          "¿Qué hizo Ana cuando llegó?",
          "Say she opened the window.",
          "Abrió la ventana.",
          "single",
        ],
        [
          67,
          "¿Qué hicieron tus amigas?",
          "Say they wrote a message.",
          "Escribieron un mensaje.|Escribieron un texto.",
          "plural",
        ],
        [
          64,
          "¿Dónde cenó Ana?",
          "Say she had dinner at the hotel.",
          "Cenó en el hotel.",
          "single",
        ],
        [
          65,
          "¿Qué visitaron tus amigos?",
          "Say they visited the castle.",
          "Visitaron el castillo.|Fueron al castillo.",
          "plural",
        ],
        [
          66,
          "¿Qué compró Ana?",
          "Say she bought a ticket.",
          "Compró un boleto.|Compró una entrada.|Compró un billete.",
          "single",
        ],
      ],
    },
    {
      title: "Ask a follow-up",
      tip: "You are talking directly to one friend. What ending signals tú in a finished action?",
      rule: "In the preterite, regular tú forms end in -aste or -iste. A yes/no question can start directly with the verb.",
      items: [
        [
          70,
          "Fui a la sierra el fin de semana.",
          "Ask one friend if they had an adventure. Use vivir.",
          "¿Viviste una aventura?|¿Viviste alguna aventura?|¿Viviste una aventura increíble?",
        ],
        [
          65,
          "El sábado estuve en el centro.",
          "Ask one friend if they visited the museum.",
          "¿Visitaste el museo?|¿Fuiste al museo?",
        ],
        [
          69,
          "Ayer fui a un restaurante nuevo.",
          "Ask one friend if they ate on the terrace.",
          "¿Comiste en la terraza?|¿Comiste en una terraza?",
        ],
        [
          67,
          "Ya hablé con el hotel.",
          "Ask one friend if they wrote a message.",
          "¿Escribiste un mensaje?|¿Escribiste algún mensaje?",
        ],
        [
          63,
          "Salí de la ciudad el viernes.",
          "Ask one friend if they traveled to Oaxaca.",
          "¿Viajaste a Oaxaca?|¿Fuiste a Oaxaca?",
        ],
        [
          62,
          "Ya tengo planes para mañana.",
          "Ask one friend if they booked a room.",
          "¿Reservaste una habitación?|¿Reservaste un cuarto?|¿Apartaste un cuarto?|¿Apartaste una habitación?",
        ],
      ],
    },
  ];
  // Each mixed challenge includes a change of subject or a connected narrative.
  const final = [
    [
      73,
      "¿Cómo terminó el viaje?",
      "Say “I visited a museum and it was an incredible week.”",
      "Visité un museo y fue una semana increíble.|Fui a un museo y fue una semana increíble.",
    ],
    [
      68,
      "¿Qué hicieron al llegar?",
      "Say “We walked to the hotel and had dinner there.”",
      "Caminamos hasta el hotel y cenamos allí.|Caminamos al hotel y cenamos ahí.|Caminamos al hotel y cenamos allí.|Caminamos hasta el hotel y cenamos ahí.",
    ],
    [
      71,
      "¿Qué pasó en la habitación?",
      "Say “She opened the window and they wrote a message.”",
      "Ella abrió la ventana y ellos escribieron un mensaje.|Abrió la ventana y escribieron un mensaje.|Ella abrió la ventana y escribieron un mensaje.|Abrió la ventana y ellos escribieron un mensaje.",
    ],
    [
      70,
      "Me encantó el viaje.",
      "Ask one friend “Did you visit the museum and eat on the terrace?”",
      "¿Visitaste el museo y comiste en la terraza?|¿Fuiste al museo y comiste en la terraza?",
    ],
  ];
  const subjects = [/^yo /, /^nosotr[oa]s /, null, /^tú /];
  const clean = (s) =>
    s
      .normalize("NFC")
      .toLowerCase()
      .replace(/[¿?¡!.,;:…]/g, " ")
      .trim()
      .replace(/\s+/g, " ");
  const unaccent = (s) =>
    s.replace(/[áéíóú]/g, (c) => "aeiou"["áéíóú".indexOf(c)]);
  const model = (item) => item[3].split("|")[0];

  function check(id, item, text) {
    const subject =
      subjects[id] ||
      (item[4] === "plural"
        ? /^(ell[oa]s|mis amig[oa]s) /
        : item[4] === "single"
          ? /^(ella|ana) /
          : /$^/);
    const normalize = (raw) => {
      const t = clean(raw).replace(subject, "");
      return item[1].includes("ayer")
        ? t
            .replace(/^ayer /, "")
            .replace(/ ayer$/, "")
            .replace(subject, "")
        : t;
    };
    const answer = normalize(text);
    const variants = item[3].split("|").map(normalize);
    if (variants.includes(answer)) return "yes";
    if (variants.some((v) => unaccent(v) === unaccent(answer))) return "accent";
    return "unmatched";
  }

  // Keep open-ended Guided Loop answers neutral unless there is a whole
  // known example. Never infer a completed action from a time word alone.
  const extra = {
    62: [
      "ayer visité un museo",
      "ayer viajé a oaxaca",
      "ayer compré un boleto",
      "ayer reservé una habitación y visité un museo",
      "ayer fui al mercado",
      "ayer viajé a puebla",
      "ayer compré un billete",
    ],
    63: ["viajé a puebla y visité el centro", "viajé a oaxaca y comí mole"],
    64: ["cené con mis amigos", "comí tacos", "cené con mi familia"],
    65: ["visité un museo y después comí tacos", "después fui al mercado"],
    66: [
      "primero visité el museo y después compré unos recuerdos",
      "visité un museo y después compré unos recuerdos",
    ],
    67: [
      "le escribí a mi amigo para contarle el viaje",
      "le escribí a mi mamá para avisarle que llegué",
    ],
    68: ["ayer caminamos hasta el hotel", "anoche caminamos hasta el hotel"],
    69: ["ustedes comieron en una terraza"],
    70: [
      "¿viviste una aventura increíble el fin de semana pasado?",
      "¿viviste una aventura el fin de semana pasado?",
    ],
    71: [
      "ella abrió la ventana y después salió",
      "abrió la ventana y después se sentó",
    ],
    72: [
      "durante esas vacaciones nadé todos los días",
      "durante el viaje caminé todos los días",
    ],
    73: [
      "fue un viaje increíble",
      "fue una semana maravillosa",
      "fue una semana increíble",
      "lo pasé muy bien",
    ],
  };
  function transfer(unit, answer) {
    if (unit.id < 62 || unit.id > 73) return null;
    const text = clean(answer || "");
    if (unit.id === 62) {
      // The prompt supplies the time. Reuse complete travel replies from
      // other lessons and permit optional "yo" or a different time position.
      const reply = text
        .replace(/^(yo )?ayer /, "")
        .replace(/^yo /, "")
        .replace(/ ayer$/, "");
      const actions = groups[0].items.filter(([id]) => id !== 62 && id !== 72);
      if (actions.some((item) => check(0, item, reply) === "yes")) return true;
      if (
        /^(?:fui|llegué) (?:al (?:museo|hotel|mercado|aeropuerto|centro)|a (?:la playa|puebla|oaxaca|la estación))$/.test(
          reply,
        )
      )
        return true;
    }
    return [unit.model, ...(extra[unit.id] || [])].some(
      (sample) => clean(sample) === text,
    );
  }

  const blank = () => ({
    version: 1,
    phase: "placement",
    order: [0, 1, 2, 3],
    pos: 0,
    draft: "",
    turn: "ask",
    round: 0,
    due: 0,
    results: [],
    skills: groups.map(() => ({
      streak: 0,
      assisted: 0,
      models: 0,
      attempts: 0,
      last: "new",
      practiced: false,
      passed: false,
    })),
  });
  const index = (s) => s.order[s.pos];
  const level = (k) =>
    k.passed
      ? 5
      : k.streak >= 2
        ? 4
        : k.streak
          ? 3
          : k.practiced
            ? 2
            : k.attempts
              ? 1
              : 0;
  function current(s) {
    const id = index(s),
      items = groups[id].items;
    if (s.phase === "challenge") return final[id];
    if (s.phase === "review")
      return items[3 + ((s.round - 1) % (items.length - 3))];
    if (s.phase === "coach") return items[s.retry ? 2 : 1];
    return items[0];
  }
  function nextTurn(s) {
    s.turn = "ask";
    s.draft = "";
    s.retry = false;
    s.reason = "";
  }
  function start(s, phase, order) {
    Object.assign(s, { phase, order, pos: 0 });
    nextTurn(s);
  }
  const weakest = (s) =>
    groups
      .map((_, i) => i)
      .sort((a, b) => level(s.skills[a]) - level(s.skills[b]));
  function practice(s, focus) {
    const order = weakest(s).filter(
      (id) => level(s.skills[id]) < 4 || id === focus,
    );
    start(s, "coach", [focus, ...order.filter((i) => i !== focus)]);
  }
  function review(s, now = Date.now()) {
    if (s.phase !== "wait" || now < s.due) return;
    s.round++;
    const order = s.round % 2 ? [2, 0, 3, 1] : [1, 3, 0, 2];
    start(s, "review", order);
  }
  function challenge(s) {
    if (s.phase === "map" && s.skills.every((k) => level(k) >= 4))
      start(s, "challenge", [1, 3, 2, 0]);
  }
  // Placement, delayed probes and mixed assessment have no hints or feedback
  // until the whole set is complete. A guided retry can never earn a streak.
  function submit(s, skip = false) {
    if (
      !["placement", "review", "challenge", "coach"].includes(s.phase) ||
      !["ask", "hint"].includes(s.turn) ||
      (!skip && !s.draft.trim())
    )
      return;
    const id = index(s),
      k = s.skills[id],
      item = current(s);
    const result = skip ? "skipped" : check(id, item, s.draft);
    if (s.phase === "coach") {
      s.reason = result;
      if (result === "yes") {
        k.practiced = true;
        s.turn = "solved";
      } else if (!skip && s.turn === "ask") {
        k.assisted++;
        s.turn = "hint";
      } else {
        k.models++;
        s.turn = "shown";
      }
      return;
    }
    const ok = result === "yes";
    k.attempts++;
    k.last = result;
    if (s.phase === "challenge") {
      k.passed = ok;
      if (!ok) k.streak = 1;
    } else {
      k.streak = ok ? k.streak + 1 : 0;
      if (!ok) k.passed = false;
    }
    s.results[id] = {
      result,
      answer: skip ? "" : s.draft,
      model: model(item),
      source: item[0],
    };
    nextTurn(s);
    if (++s.pos === s.order.length) {
      s.previous = s.phase;
      s.phase = s.skills.every((x) => x.passed) ? "complete" : "map";
      s.pos = 0;
    }
  }
  function advance(s, now = Date.now()) {
    if (s.phase !== "coach" || !["shown", "solved"].includes(s.turn)) return;
    const retry = s.turn === "shown" && !s.retry;
    nextTurn(s);
    if (retry) {
      s.retry = true;
      return;
    }
    if (++s.pos === s.order.length) {
      s.pos = 0;
      s.phase = "wait";
      s.due = now + day;
    }
  }
  return {
    groups,
    final,
    blank,
    check,
    transfer,
    model,
    index,
    current,
    level,
    weakest,
    practice,
    review,
    challenge,
    submit,
    advance,
  };
})();
if (typeof module !== "undefined") module.exports = TravelTutor;

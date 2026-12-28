/* Offline-Kartenauswahl und Übungsformate. Keine Änderung am importierten Stapel. */
const Rep = (() => {
  function shuffle(items) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Auch eine übersprungene Karte zählt als gesehen. Bei Gleichstand
  // (z.B. nach dem Import) haben Tagesfächer und offene Fehler Vorrang.
  function pick(cards, history, limit, subjects = []) {
    const last = c => Math.max(history[c.id]?.seen || 0, Date.parse(c.zuletzt) || 0);
    const error = c => ["teilweise", "falsch"].includes(c.letzte);
    const pool = shuffle(cards).sort((a,b) => last(a) - last(b)
      || error(b) - error(a) || String(a.faellig || "").localeCompare(String(b.faellig || "")));
    const chosen = [];
    for (const subject of subjects) {
      if (!pool.length || chosen.length >= limit) break;
      const at = pool.findIndex(c => c.fach === subject && last(c) === last(pool[0]));
      if (at >= 0) chosen.push(...pool.splice(at, 1));
    }
    // Erst die ältesten auswählen, dann innerhalb der Runde die Fächer mischen.
    chosen.push(...pool.slice(0, limit - chosen.length));
    // Auch beim Rundenwechsel zuerst ungesehene Karten zeigen.
    const remaining = shuffle(chosen).sort((a,b) => Number(!!last(a))-Number(!!last(b)));
    if (remaining.length > 1 && last(remaining[0])) {
      const oldest = Math.min(...remaining.map(last));
      const first = remaining.findIndex(c => last(c) === oldest);
      remaining.unshift(...remaining.splice(first,1));
    }
    const ids = [];
    let previous;
    while (remaining.length) {
      const at = ids.length ? remaining.findIndex(c =>
        !!last(c) === !!last(remaining[0]) && c.fach !== previous) : 0;
      const [c] = remaining.splice(Math.max(0,at), 1);
      previous = c.fach;
      ids.push(c.id);
    }
    return ids;
  }

  const normalize = s => s.toLocaleLowerCase("de");
  const plain = value => (Array.isArray(value) ? value.join("\n") : String(value ?? ""))
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_,name,alias) => alias || name)
    .replace(/\*\*|__|\x60/g, "").replace(/^\s*[-•]\s+/gm, "").trim();
  const ignore = new Set(("der die das den dem des ein eine einer eines einem einen im in am an von mit für zu zum zur auf aus als bei durch und oder aber sowie ohne über unter nach vor zwischen gegen während wenn dann weil damit dass daher dabei daraus hier dort auch nur ist sind wird werden wurde kann können muss müssen gilt hat haben liegt gibt man mehr weniger immer nicht kein keine sehr sich diese dieser dieses sie er es je pro sonst also bzw z b zb beispiel formel merksatz wichtig unterschied grund folge achtung").split(" "));
  // Fachbegriffe und Abkürzungen bevorzugen. Zahlen und Vorzeichen beibehalten.
  function terms(text) {
    const words = text.match(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu) || [];
    return [...new Set(words.filter(w => w.length <= 30 && !ignore.has(normalize(w))
      && (/^\p{Lu}[\p{L}-]{2,}$/u.test(w) || /^\p{Lu}{2}$/u.test(w)
        || /^\p{Ll}{6,}$/u.test(w))))];
  }
  function snippets(c) {
    const question = normalize(plain(c.frage));
    const text = plain(c.kern);
    const lines = text.split(/\n+|(?<=[.!?;])\s+(?=\p{Lu})/u)
      .map(line => line.trim()).filter(line => line.length && line.length <= 180 && !/[\\$]/.test(line));
    // Kurze Listen lassen sich gemeinsam als Mehrfachauswahl abfragen.
    if (lines.length > 1 && text.length <= 140 && lines.every(line => line.length < 60)) {
      lines.unshift(lines.join(" · "));
    }
    return lines.map(line => {
        const words = terms(line).filter(w => !question.includes(normalize(w)));
        const nouns = words.filter(w => /^\p{Lu}/u.test(w));
        return {line, words: shuffle(nouns.length ? nouns : words)};
      }).filter(part => part.words.length);
  }

  function index(cards) {
    const bank = new Map();
    for (const c of cards) {
      if (!bank.has(c.fach)) bank.set(c.fach, new Set());
      for (const term of terms(plain(c.kern))) bank.get(c.fach).add(term);
    }
    return bank;
  }

  const types = ["kurz", "einzel", "mehrfach", "wahr"];
  function makeQuiz(c, bank, formats, last) {
    const parts = shuffle(snippets(c));
    const context = normalize(plain(c.frage) + " " + plain(c.kern));
    const other = [...bank].filter(([f]) => f !== c.fach).flatMap(([,set]) => [...set]);
    const pool = [...shuffle(bank.get(c.fach) || []), ...shuffle(other)];
    const used = new Set();
    const wrong = pool.filter(w => {
      const key = normalize(w);
      if (context.includes(key) || used.has(key)) return false;
      used.add(key);
      return true;
    });
    const priority = shuffle(types).sort((a,b) =>
      (a === formats.at(-1)) - (b === formats.at(-1)) ||
      formats.filter(x => x === a).length - formats.filter(x => x === b).length ||
      (a === last) - (b === last));
    for (const type of priority) {
      if (type === "kurz") return {type};
      const count = type === "mehrfach" ? 2 : 1;
      for (const {line, words} of parts) {
        const keys = words.slice(0,count);
        if (keys.length < count || new Set(keys.map(normalize)).size !== count) continue;
        const alternatives = wrong.filter(w => /^\p{Lu}/u.test(w) === /^\p{Lu}/u.test(keys[0]));
        if (alternatives.length < (type === "wahr" ? 1 : 2)) continue;
        const gap = line.replace(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu,
          word => keys.includes(word) ? "___" : word);
        if (type === "wahr") {
          const yes = Math.random() < 0.5;
          return {type, gap, suggested: yes ? keys[0] : alternatives[0],
            options:["Richtig","Falsch"], correct:[yes ? "Richtig" : "Falsch"], keys, line};
        }
        return {type, gap, options:shuffle([...keys, ...alternatives.slice(0,2)]),
          correct:keys, keys, line};
      }
    }
    return {type:"kurz"};
  }

  function grade(q, selected) {
    const hits = q.correct.filter(x => selected.includes(x)).length;
    if (hits === q.correct.length && selected.length === hits) return "richtig";
    return hits && selected.length <= q.correct.length ? "teilweise" : "falsch";
  }
  // Änderungen nur für genau die Frage und den Antwortkern übernehmen,
  // auf denen die Überarbeitung beruht. Der Wochenstapel bleibt unverändert.
  function revise(card, edits) {
    let frage=card.frage;
    for (const edit of edits) {
      if (String(edit.cardId) !== String(card.id) || edit.vorher !== frage ||
          JSON.stringify(edit.kern) !== JSON.stringify(card.kern)) continue;
      frage=edit.frage;
    }
    return frage===card.frage ? card : {...card,frage};
  }
  function mergeEdits(cards, previous, incoming) {
    if (!Array.isArray(incoming) || !incoming.length) return null;
    const edits=[...previous];
    let changed=0;
    for (const item of incoming) {
      if (!item || typeof item.frage !== "string" || !item.frage.trim()
          || item.frage.length>1000 || typeof item.vorher !== "string"
          || item.kern==null || !Object.hasOwn(cards,item.cardId)) continue;
      const current=revise(cards[item.cardId],edits);
      const edit={cardId:current.id,vorher:item.vorher,kern:item.kern,frage:item.frage.trim()};
      if (revise(current,[edit])===current) continue;
      edits.push(edit);
      changed++;
    }
    return {edits, changed};
  }
  // Von Hand geschriebene Frage: erste Option ist richtig, Reihenfolge wird gemischt.
  function kernQuiz(c) {
    const q = c.quiz;
    if (!q || !Array.isArray(q.optionen) || q.optionen.length < 2 || q.optionen.some(o => typeof o !== "string" || !o)
        || new Set(q.optionen).size !== q.optionen.length) return null;
    return {type:"einzel", kern:true, options:shuffle(q.optionen), correct:[q.optionen[0]],
      keys:[q.optionen[0]], warum:q.warum || "", bild:q.bild, danach:q.bildDanach};
  }
  // Der Wochen-Sync kennt nur Karten. Kernfragen bleiben, solange der Antwortkern gleich ist.
  function keepQuiz(cards, before) {
    for (const c of Object.values(cards)) {
      const old = before[c.id];
      if (!c.quiz && old?.quiz && plain(old.kern) === plain(c.kern)) c.quiz = old.quiz;
    }
  }
  // Steht eine Prüfung an, kommt die halbe Runde aus ihrem Stoff.
  function pickFocus(cards, history, limit, subjects, inFocus) {
    const near = cards.filter(inFocus), rest = cards.filter(c => !inFocus(c));
    if (!near.length) return pick(cards, history, limit, subjects);
    const b = pick(rest, history, Math.min(rest.length, Math.floor(limit / 2)), subjects);
    const a = pick(near, history, limit - b.length);
    if (a.length + b.length < limit) b.push(...pick(rest.filter(c => !b.includes(c.id)), history, limit - a.length - b.length));
    const out = [];
    while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); }
    return out;
  }
  return {kernQuiz, keepQuiz, pickFocus, pick, index, makeQuiz, grade, plain, types, revise, mergeEdits};
})();
if (typeof module !== "undefined") module.exports = Rep;

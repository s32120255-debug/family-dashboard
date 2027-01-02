// ===================================================================================
// 📖 기록 읽기 전용 창구 (엄마 1/1): 열쇠가 맞을 때만, 아래에 적힌 공부 기록만 보여 줘요.
// · 읽기(GET)만. 저장하는 코드가 이 파일에 없어요. 부르는 쪽이 문서 이름을 고를 수 없어요(SRC 목록만).
// · 내보내는 것: 날짜, 푼 문제, 맞고 틀림, 고른 답, 했는지·건너뛰었는지. 이름·계정·걸린 시간·느낌·직접 쓴 글은 안 내보내요.
// · 열쇠는 저장소에 없고 SHA-256만 KEY_HASH에 있어요. 비우고 다시 올리면 창구가 닫혀요.
// GET ?days=1~31(기본 1)&app=rounds,math,irr,irr2,noun,read,cornell,w9,five,blank,review,maps,hanja(비우면 전부), 머리글 x-read-key
// ===================================================================================
const crypto = require("crypto");
const KEY_HASH = "7f9d3c66061b9509ab515e7b6038009e6982d7dbc508d81b265096c50d24dfd2";

const unpack = (v) => (v && typeof v._j === "string" ? JSON.parse(v._j) : v || {});
const obj = (v) => (v && typeof v === "object" ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
// 글자는 짧게 자르고, 혹시 섞인 이름·메일은 가려요
const str = (v, n = 300) => (v == null ? undefined : String(v).slice(0, n).replace(/[^\s@"]+@[^\s@"]+/g, "[메일]").replace(/(권\s*)?시훈|(Kwon\s*)?\bShane\b(\s*Kwon)?/gi, "[아이]"));
const num = (v) => (typeof v === "number" && isFinite(v) ? v : undefined);
const nums = (v) => (Array.isArray(v) ? v.slice(0, 200).map(num) : undefined);
const strs = (v) => arr(v).slice(0, 50).map((x) => str(x, 120));
const yes = (v) => !!v;
const pair = (v) => (Array.isArray(v) ? [num(v[0]), num(v[1])] : undefined);
// 새벽 6시 전 기록(엄마가 눌러 본 것일 수 있음) 표시. 시각 자체는 안 내보내요.
const dawn = (t) => { const d = new Date(t); return t && t !== true && !isNaN(d) && new Date(+d + 9 * 3600e3).getUTCHours() < 6 ? true : undefined; };
const kday = (t) => { const d = new Date(t); return t && !isNaN(d) ? new Date(+d + 9 * 3600e3).toISOString().slice(0, 10) : undefined; };
const mapObj = (o, f) => Object.fromEntries(Object.entries(obj(o)).slice(0, 400).map(([k, v]) => [str(k, 80), f(v, k)]));
// {날짜: …} 가운데 고른 날만
const pick = (days, D, f) => Object.fromEntries(D.filter((d) => obj(days)[d]).map((d) => [d, f(obj(days)[d])]));

// 아직 안 끝낸 날: 지금까지 푼 것
const cur = (v, D) => { const c = obj(v.cur); return D.includes(c.date) ? arr(c.steps).slice(0, 200).map((s, i) => { const r = obj(c.res)[i]; return r ? { kind: str(obj(s).t, 12), item: str(obj(s).id || obj(s).b || obj(s).pid || obj(s).g, 120), ok: r.ok == null ? undefined : yes(r.ok), answered: str(r.a, 120) || undefined, score: num(r.score) } : null; }).filter(Boolean) : undefined; };

// 영어 읽기·단어 항목. kind: bl 책 문장 빈칸 고르기 / rv·mean 뜻 / back·df 단어 고르기 / letters 빠진 글자 / spell 전부 쓰기 / s·tq 문장 / g 긴 문장 / c 내용 / v 맞다·틀리다 / np 새 글 / q 중심 생각. sentence = 책 문장 번호, again = 어제 놓친 것
const rdItems = (v) => arr(v).slice(0, 80).map((x) => ({ kind: str(x.t, 8), word: str(x.w, 40) || undefined, idiom: x.id ? true : undefined, sentence: num(x.n), answered: str(x.a, 80) || undefined, ok: yes(x.ok), dontKnow: x.dk ? true : undefined, again: x.y ? true : undefined }));
const shape = {
  rounds: (v) => ({ mode: str(v.mode, 10), firstRoundDone: yes(v.brk), allDone: yes(v.end), parts: mapObj(v.b, (x) => ({ done: yes(obj(x).done), dawn: dawn(obj(x).done), skip: num(obj(x).skip) || 0 })) }),
  math: (v) => ({ sets: arr(v.sets).slice(0, 80).map((s) => ({ type: str(s.type, 20), step: num(s.step), label: str(s.lab, 80), n: num(s.n), wrong: num(s.w), phase: s.ph === "chk" ? "knowCheck" : s.ph === "ez" ? "afterLesson" : s.ph === "keep" ? "previousStep" : s.ph === "ck" ? "progressCheck" : undefined, dawn: dawn(s.at), items: arr(s.items).slice(0, 60).map((x) => ({ q: str(x.q), a: str(x.a, 120), tries: strs(x.g), first: yes(x.ok1), ok: yes(x.ok), skip: x.skip ? true : undefined, pattern: str(x.pat, 120) || undefined })) })), lessons: arr(v.les).slice(0, 10).map((l) => ({ type: str(l.type, 20), step: num(l.step), kind: l.k === "chk" ? "knowCheck" : "lesson", first: yes(l.ok) })) }),
  irr: (v, D) => ({ inProgress: cur(v, D), days: pick(v.days, D, (d) => ({ done: yes(d.end), dawn: dawn(d.end), newVerbs: strs(d.nv), score: num(d.score), review: pair(d.rv), items: arr(d.items).slice(0, 200).map((x) => ({ kind: str(x.t, 12), verb: str(x.b, 40), ok: x.ok == null ? undefined : yes(x.ok), score: num(x.score) })) })),
    wrong: arr(v.errs).filter((e) => D.includes(obj(e).d)).map((e) => ({ date: str(e.d, 10), verb: str(e.b, 40), form: str(e.k, 6), answered: str(e.a, 60), error: str(e.e, 12) })) }),
  // 불규칙 동사 확인표(동사마다 지금 상태, days와 상관없이 전부): last = 마지막으로 푼 날, ok = 그때 맞았나(없으면 배우기만 함), due = 다시 볼 날
  irr2: (v) => ({ verbs: mapObj(v.c, (c) => ({ last: kday(obj(c).l), ok: obj(c).ok == null ? undefined : yes(c.ok), right: num(obj(c).r), wrong: num(obj(c).w), box: num(obj(c).box), due: str(obj(c).due, 10), graduated: str(obj(c).done, 10), dawn: dawn(obj(c).l) })),
    regularOrNot: mapObj(v.g, (c) => ({ last: kday(obj(c).l), ok: obj(c).last == null ? undefined : yes(c.last), asked: num(obj(c).n), right: num(obj(c).o), due: str(obj(c).due, 10), dawn: dawn(obj(c).l) })) }),
  noun: (v, D) => ({ group: str(v.g, 20), inProgress: cur(v, D), days: pick(v.days, D, (d) => ({ done: yes(d.end), dawn: dawn(d.end), fresh: pair(d.nf), mixed: pair(d.mx), review: pair(d.rv), items: arr(d.items).slice(0, 200).map((x) => ({ id: str(x.id, 120), ok: yes(x.ok), answered: str(x.a, 120), kind: str(x.k, 2) })) })),
    wrong: arr(v.errs).filter((e) => D.includes(obj(e).d)).map((e) => ({ date: str(e.d, 10), id: str(e.id, 120), answered: str(e.a, 120), error: str(e.e, 12) })) }),
  read: (v, D) => ({ book: str(v.book, 20), days: pick(v.days, D, (d) => ({ done: yes(d.end), dawn: dawn(d.end), book: str(d.b, 20), kind: str(d.kind, 6), from: num(d.from), to: num(d.to), sentences: Array.isArray(d.si) ? d.si.slice(0, 30).map((i) => num(i) + 1) : undefined, weekLetters: pair(d.sp), idioms: d.id ? { words: pair(d.id.w), weekLetters: pair(d.id.sp) } : undefined, newWords: strs(d.nw), words: pair(d.w), chunks: pair(d.s), meaning: pair(d.tq), questions: pair(d.q), longSents: pair(d.g), dontKnow: num(d.dk), items: rdItems(d.it),
    // 지난 단어: weekendTest = 토·일 시험(spelling = 단어 전부 쓰기), 아니면 평일(spelling = 빠진 글자 채우기). missed = 틀림, dontKnow = 「모르겠어요」. items = 첫 답만
    review: d.rw ? { done: yes(d.rw.end), first: pair(d.rw.w), words: strs(d.rw.k), missed: strs(d.rw.x), dontKnow: strs(d.rw.dk), weekendTest: yes(d.rw.test), meaning: pair(d.rw.mn), spelling: pair(d.rw.sp), idioms: d.rw.id ? { meaning: pair(d.rw.id.mn), spelling: pair(d.rw.id.sp) } : undefined, items: rdItems(d.rw.it) } : undefined })) }),
  cornell: (v, D) => { const d = obj(v.day), np = obj(d.np);
    return { today: D.includes(d.date) ? { date: str(d.date, 10), done: yes(d.fin), dawn: dawn(d.fin), step: str(d.ph, 12), page: str(d.newId, 40), review: mapObj(d.rvAns, (x) => yes(obj(x).ok)), missedRows: Object.keys(obj(np.bk)).filter((k) => obj(np.bk[k]).miss) } : null,
      pages: Object.fromEntries(Object.entries(obj(v.pages)).filter(([, p]) => D.includes(obj(p).done)).map(([k, p]) => [str(k, 40), { done: str(p.done, 10), missedRows: nums(p.red) }])) }; },
  w9: (v) => { const part = (p) => { p = obj(p); return { done: str(p.done, 10), a: mapObj(p.a, (a) => (a && typeof a === "object" ? { ok: num(a.ok), evidence: num(a.e), spot: num(a.sp), wrongPicks: nums(a.m), wrongFixes: nums(a.x) } : num(a))) }; };
    const fm = obj(v.fm); return { dawn: dawn(v.at), clinic: part(v.fc), fix: part(v.fr), mock: { ...part(v.fm), firstHalf: num(fm.A), secondHalf: num(fm.B), predicted: num(fm.p), why: mapObj(fm.w, num) } }; },
  five: (v, D) => ({ days: pick(v.days, D, (d) => ({ done: yes(d.fin), q: strs(d.q), slots: mapObj(d.sl, (x) => str(x, 2)), a: mapObj(d.a, (a) => ({ picks: nums(obj(a).c), evidence: num(obj(a).e), mode: str(obj(a).md, 10) || undefined, slip: num(obj(a).sl), done: yes(obj(a).d) })) })) }),
  blank: (v, D) => { const days = pick(v.days, D, (d) => ({ half1: yes(d.p1), half2: yes(d.p2), maps: strs(d.u) })), ids = [...new Set(Object.values(days).flatMap((d) => d.maps))];
    return { days, maps: Object.fromEntries(ids.map((id) => [id, obj(obj(v.units)[id])]).map(([id, u]) => [id, { graded: str(u.g, 10), done: str(u.d, 10), a: mapObj(u.a, num), retry: mapObj(u.re, num) }])) }; },
  // 지도·그래프(maps/): lesson = 묶음 번호(maps/days.js name), a = 화면마다 {wrong: 틀리게 누른 답, done}. 마지막 화면이 혼자 하기(ok = 맞힘), 앞은 배우기
  // 한자(hanja/write.js): newChars 새 글자, write 안 보고 쓰기·tap 뜻(hun) 고르기 [처음에 맞힘, 전체], hints = 보여 준 획 수. chars = 여기서 쓴 글자(box 6 = 1·3·7·14·30일 뒤 모두 혼자 씀 = 아는 글자)
  hanja: (v, D) => ({ chars: mapObj(Object.fromEntries(Object.entries(obj(v.ch)).filter(([, c]) => obj(c).wr)), (c) => ({ box: num(c.b), next: str(c.n, 10), missed: num(c.w) })), days: pick(obj(v.rd).days, D, (d) => ({ done: yes(d.end), dawn: dawn(d.end), newChars: strs(d.nw), write: pair(d.wr), tap: pair(d.tap), items: arr(d.it).slice(0, 60).map((x) => ({ kind: str(obj(x).t, 4), char: str(obj(x).c, 2), ok: yes(obj(x).ok), hints: num(obj(x).h), answered: str(obj(x).a, 2) || undefined })) })) }),
  maps: (v, D) => ({ days: pick(v.days, D, (d) => ({ done: yes(d.fin), dawn: dawn(d.fin), lesson: num(d.g), a: mapObj(d.a, (a) => ({ wrong: strs(obj(a).x), ok: yes(obj(a).ok), done: yes(obj(a).d) })) })) }),
  // 평일 국어 복습(ko-review): learn = 1바퀴 하나씩 배우기(화면마다 고른 보기 차례, 0 = 정답), blank = 2바퀴 백지(0 = 정답, -1 = 모르겠어요), due = 지난번에서 다시 나온 칸
  review: (v, D) => { const days = pick(v.days, D, (d) => ({ unit: str(d.u, 40), friday: d.fri ? strs(d.fri) : undefined, half1: yes(d.p1), half2: yes(d.p2), done: yes(d.fin) })), on = Object.values(days).map((d) => d.unit);
    return { days, learn: Object.fromEntries(Object.entries(obj(v.ls)).filter(([id, s]) => on.includes(id) || D.includes(obj(s).d)).map(([id, s]) => [str(id, 40), { done: str(obj(s).d, 10), picks: mapObj(obj(s).a, nums) }])),
      blank: Object.fromEntries(Object.entries(obj(v.units)).filter(([k]) => D.includes(k.slice(0, 10))).map(([k, u]) => { u = obj(u); return [str(k, 40), { graded: str(u.g, 10), done: str(u.d, 10), due: strs(u.due), a: mapObj(u.a, num), retry: mapObj(u.re, num) }]; })) }; },
};
// 읽는 문서 목록(이것뿐)
const SRC = {
  rounds: { each: (d) => "sihun/data/rounds/" + d }, math: { each: (d) => "mathApp/family/days/" + d, parts: true },
  irr: { doc: "sihun/data/speed/irr" }, irr2: { doc: "sihun/data/speed/irr2" }, noun: { doc: "sihun/data/speed/noun" }, read: { doc: "sihun/data/rounds/read" },
  cornell: { doc: "sihun/data/kocornell/state" }, w9: { doc: "sihun/data/kocornell/w9" }, five: { doc: "sihun/data/koFive/state" }, blank: { doc: "sihun/data/koBlank/state" }, review: { doc: "sihun/data/koReview/state" }, maps: { doc: "sihun/data/maps/state" }, hanja: { doc: "hanja/s-83afd7e83abd2cf0" },
};
const readMath = async (db, p, v) => { let j = v.j || ""; for (let i = 1; i < Math.min(20, v.parts || 1); i++) { const s = await db.doc(p + "~" + i).get(); j += s.exists ? s.data().j || "" : ""; } return j ? JSON.parse(j) : {}; };
const kst = (ago) => new Date(Date.now() + 9 * 3600e3 - ago * 864e5).toISOString().slice(0, 10);
const keyOk = (key, hash = KEY_HASH) => { if (!/^[0-9a-f]{64}$/.test(hash) || typeof key !== "string" || key.length < 32) return false; return crypto.timingSafeEqual(crypto.createHash("sha256").update(key).digest(), Buffer.from(hash, "hex")); };

async function collect(db, apps, n) {
  const D = Array.from({ length: n }, (_, i) => kst(i)), out = {};
  await Promise.all(apps.map(async (a) => {
    try {
      const S = SRC[a];
      if (S.each) { const L = await Promise.all(D.map(async (d) => { const p = S.each(d), s = await db.doc(p).get(); if (!s.exists) return null; return [d, shape[a](S.parts ? await readMath(db, p, s.data()) : unpack(s.data()), D)]; })); out[a] = Object.fromEntries(L.filter(Boolean)); }
      else { const s = await db.doc(S.doc).get(); out[a] = s.exists ? shape[a](unpack(s.data()), D) : null; }
    } catch (e) { console.error("readLog", a, e && e.name); out[a] = { err: "read" }; }   // 내용은 기록(로그)에 안 남겨요
  }));
  return { today: D[0], since: D[n - 1], ...out };
}
const handler = (getDb, hash) => async (req, res) => {
  res.set("Cache-Control", "no-store"); res.set("X-Robots-Tag", "noindex, nofollow");
  if (!keyOk(req.get("x-read-key"), hash)) return res.status(403).json({ err: "key" });
  if (req.method !== "GET") return res.status(405).json({ err: "method" });
  const all = Object.keys(SRC), q = req.query.app == null ? all : String(req.query.app).split(",");
  if (!q.length || !q.every((a) => all.includes(a))) return res.status(400).json({ err: "app" });
  const n = Math.min(31, Math.max(1, parseInt(req.query.days, 10) || 1));
  return res.status(200).json(await collect(getDb(), [...new Set(q)], n));
};
module.exports = { handler };

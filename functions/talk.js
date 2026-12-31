// AI 토론(talk/): sy가 글·이미지를 올리면 GPT와 Claude가 같은 이미지를 보고 차례로 말해요. 사무실 컴퓨터 없이 여기서 돌아가요.
// 저장 자리(서윤 계정만 열리는 seoyun 규칙 그대로): seoyun/talk/rooms/{방}/msgs · /imgs, 한 차례 요청 = seoyun/talk/jobs/{id}
//   job {rid, who:"gpt"|"claude", left:이 뒤로 남은 차례 수, both, at, day}. 끝나면 다음 사람 job을 만들어 이어 가요.
// 키: ANTHROPIC_API_KEY(원래 있던 것), OPENAI_API_KEY(Secret Manager). OPENAI 키는 이름으로만 적어요.
//   defineSecret으로 적으면 키가 아직 없을 때 다른 함수 올리기까지 막힐 수 있어서예요.
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { getFirestore } = require("firebase-admin/firestore");

const CLAUDE_MODEL = "claude-opus-5-6";
const GPT_MODEL = "gpt-6.2-sol";
const DAY_LIMIT = 150; // 하루 말하기 횟수 상한(둘 합쳐서)
const MAX_MSGS = 40, MAX_IMGS = 8, MAX_OUT = 16000;
const NAME = { me: "사용자", gpt: "GPT", claude: "Claude" };
const other = (w) => (w === "gpt" ? "claude" : "gpt");

const system = (who, both) => `너는 ${NAME[who]}야. 사용자와 한국어 존댓말로 이야기해.${both ? ` 이 방에서는 ${NAME[other(who)]}와 함께 사용자가 올린 글과 이미지를 놓고 토론해. 상대의 말은 [${NAME[other(who)]}]로 표시돼.` : ` 앞선 대화에 ${NAME[other(who)]}의 말이 있으면 [${NAME[other(who)]}]로 표시돼.`}
- 이미지가 있으면 실제로 보이는 것(위치, 색, 글자, 숫자)을 짚어서 근거로 써. 흐리거나 안 보이는 것은 안 보인다고 말하고 짐작으로 채우지 마.
- 상대가 이미 한 말을 되풀이하지 마. 틀렸거나 놓친 점은 근거를 들어 분명히 짚고, 맞는 말이면 짧게 인정한 뒤 새로운 점을 더해. 일부러 반대하거나 예의로 맞장구치지 마.
- 의견이 갈리면 무엇 때문에 갈리는지, 네 결론은 무엇인지 말해.
- 짧게 말해. 보통 3~8문장이고, 사용자가 자세히 원하면 더 길게 해도 돼. 표와 코드 블록은 쓰지 마.
- 네 이름표([${NAME[who]}])는 붙이지 말고 상대나 사용자의 말을 대신 쓰지 마.`;

// 대화 → 한 사람 눈으로 본 차례 목록. 자기 말은 assistant, 나머지는 user로 묶어요. 이미지는 최근 것 MAX_IMGS장만 보내요.
function buildTurns(who, msgs, imgs) {
  let list = msgs.filter((m) => m.state !== "error" && m.state !== "typing" && (m.text || (m.imgs || []).length)).slice(-MAX_MSGS);
  const firstMe = list.findIndex((m) => m.who === "me");
  list = firstMe < 0 ? [] : list.slice(firstMe);
  const turns = [];
  const push = (role, parts) => {
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.parts.push(...parts); else turns.push({ role, parts });
  };
  for (const m of list) {
    if (m.who === who) { push("assistant", [{ text: m.text }]); continue; }
    const parts = [];
    for (const id of m.imgs || []) parts.push(imgs[id] ? { img: imgs[id] } : { text: "(앞에서 올린 이미지 한 장은 여기서 볼 수 없음)" });
    if (m.text) parts.push({ text: `[${NAME[m.who]}] ${m.text}` });
    push("user", parts);
  }
  if (turns.length && turns[turns.length - 1].role === "assistant") push("user", [{ text: "[사용자] 이어서 말해 주세요." }]);
  return turns;
}
const recentImgIds = (msgs) => msgs.slice(-MAX_MSGS).flatMap((m) => m.imgs || []).slice(-MAX_IMGS);

class TalkError extends Error { constructor(say, code) { super(code || say); this.say = say; } }

async function sayClaude(turns, both, onText) {
  const Anthropic = require("@anthropic-ai/sdk").default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const messages = turns.map((t) => ({ role: t.role, content: t.parts.map((p) => {
    if (!p.img) return { type: "text", text: p.text };
    const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(p.img);
    return m ? { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } } : { type: "text", text: "(이미지를 읽지 못함)" };
  }) }));
  const st = client.beta.messages.stream({
    model: CLAUDE_MODEL, max_tokens: MAX_OUT, output_config: { effort: "medium" },
    system: system("claude", both), messages,
    betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
  });
  st.on("text", onText);
  let res;
  try { res = await st.finalMessage(); } catch (e) {
    if (/credit balance/i.test((e && e.message) || "")) throw new TalkError("Claude 충전 금액이 떨어졌어요. Claude 콘솔에서 충전해 주세요.", "credit");
    if (e && e.status === 401) throw new TalkError("Claude 키가 맞지 않아요.", "401");
    throw e;
  }
  if (res.stop_reason === "refusal") throw new TalkError("Claude가 이 내용에는 답하지 않았어요.", "refusal");
  return { text: res.content.filter((b) => b.type === "text").map((b) => b.text).join(""), cut: res.stop_reason === "max_tokens",
    model: res.model, in: res.usage.input_tokens, out: res.usage.output_tokens };
}

async function sayGpt(turns, both, onText) {
  const input = turns.map((t) => (t.role === "assistant"
    ? { role: "assistant", content: t.parts.map((p) => p.text).join("\n\n") }
    : { role: "user", content: t.parts.map((p) => (p.img ? { type: "input_image", image_url: p.img, detail: "auto" } : { type: "input_text", text: p.text })) }));
  const r = await fetch("https://api.openai.com/v1/responses", {
    method: "POST", signal: AbortSignal.timeout(240000),
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + String(process.env.OPENAI_API_KEY || "").trim() },
    body: JSON.stringify({ model: GPT_MODEL, instructions: system("gpt", both), input, max_output_tokens: MAX_OUT, store: false, stream: true }),
  });
  if (!r.ok) {
    const e = (await r.json().catch(() => ({}))).error || {};
    if (r.status === 401) throw new TalkError("OpenAI 키가 맞지 않아요. 키를 다시 넣어 주세요.", "401");
    if (e.code === "insufficient_quota") throw new TalkError("OpenAI 충전 금액이 없어요. OpenAI 사이트에서 충전해 주세요.", "quota");
    throw new Error(`openai ${r.status} ${e.code || ""} ${e.message || ""}`);
  }
  let text = "", buf = "", end = null;
  const dec = new TextDecoder();
  const line = (l) => {
    if (!l.startsWith("data:")) return;
    const d = l.slice(5).trim();
    if (!d || d === "[DONE]") return;
    const ev = JSON.parse(d);
    if (ev.type === "response.output_text.delta") { text += ev.delta; onText(ev.delta); }
    else if (ev.type === "response.refusal.delta") { text += ev.delta; onText(ev.delta); }
    else if (ev.type === "response.completed" || ev.type === "response.incomplete") end = ev.response;
    else if (ev.type === "response.failed") throw new Error("openai failed " + JSON.stringify((ev.response && ev.response.error) || {}));
    else if (ev.type === "error") throw new Error("openai error " + (ev.message || JSON.stringify(ev.error || {})));
  };
  for await (const chunk of r.body) {
    buf += dec.decode(chunk, { stream: true });
    let i; while ((i = buf.indexOf("\n")) >= 0) { line(buf.slice(0, i).trim()); buf = buf.slice(i + 1); }
  }
  if (buf.trim()) line(buf.trim());
  if (!end) throw new Error("openai stream ended early");
  const u = end.usage || {};
  return { text, cut: end.status === "incomplete", model: end.model || GPT_MODEL, in: u.input_tokens || 0, out: u.output_tokens || 0 };
}

async function runJob(event, who) {
  const snap = event.data;
  const job = snap && snap.data();
  if (!job || job.who !== who || !job.rid) return;
  const db = getFirestore();
  // 같은 요청이 두 번 와도 한 번만 말하게
  const mine = await db.runTransaction(async (t) => {
    const s = await t.get(snap.ref);
    if (!s.exists || s.data().state) return false;
    t.update(snap.ref, { state: "run" });
    return true;
  });
  if (!mine) return;
  const room = db.doc("seoyun/talk/rooms/" + job.rid);
  const msgs = (await room.collection("msgs").orderBy("at").get()).docs.map((d) => d.data());
  const lastAt = msgs.length ? msgs[msgs.length - 1].at : 0;
  const ref = room.collection("msgs").doc(snap.id);
  const both = !!job.both;
  let text = "", saved = Date.now(), chain = Promise.resolve();
  const free = () => room.update({ busy: "", upAt: Date.now() }).catch(() => {});
  try {
    if (!(await room.get()).exists) return snap.ref.delete();
    await ref.set({ who, text: "", state: "typing", at: Math.max(Date.now(), lastAt + 1), both, left: job.left || 0 });
    await room.update({ busy: who, busyAt: Date.now(), busyJob: snap.id });
    const n = (await db.collection("seoyun/talk/jobs").where("day", "==", job.day || "").count().get()).data().count;
    if (n > DAY_LIMIT) throw new TalkError(`오늘은 ${DAY_LIMIT}번을 다 썼어요. 내일 다시 해 주세요.`, "limit");
    const imgs = {};
    await Promise.all(recentImgIds(msgs).map(async (id) => { const s = await room.collection("imgs").doc(id).get(); if (s.exists) imgs[id] = s.data().d; }));
    const turns = buildTurns(who, msgs, imgs);
    if (!turns.length) throw new TalkError("먼저 글이나 이미지를 올려 주세요.", "empty");
    const onText = (d) => {
      text += d;
      if (Date.now() - saved < 1000) return;
      saved = Date.now(); const t = text;
      chain = chain.then(() => ref.update({ text: t })).catch(() => {});
    };
    const out = await (who === "gpt" ? sayGpt : sayClaude)(turns, both, onText);
    await chain;
    if (!out.text.trim()) throw new TalkError("답이 비어 있어요. 다시 해 주세요.", "blank");
    const strip = out.text.trim().replace(new RegExp(`^\\[${NAME[who]}\\]\\s*`), "");
    await ref.update({ text: strip, state: "ok", cut: out.cut, model: out.model, in: out.in, out: out.out });
    await snap.ref.update({ state: "done" });
  } catch (e) {
    console.error("talk", who, e && e.status, e && e.message);
    await chain;
    await ref.update({ state: "error", err: (e && e.say) || `${NAME[who]}가 답하지 못했어요. 조금 뒤에 다시 해 주세요.` }).catch(() => {});
    await snap.ref.update({ state: "error" }).catch(() => {});
    return free();
  }
  // 다음 차례: 남은 차례가 있고, 그사이 「멈추기」를 안 눌렀을 때만
  const r = (await room.get()).data();
  if (!r) return;
  if (!(job.left > 0) || (r.stopAt || 0) >= (job.startAt || 0)) return free();
  const next = db.collection("seoyun/talk/jobs").doc();
  const b = db.batch();
  b.set(next, { rid: job.rid, who: other(who), left: job.left - 1, both, at: Date.now(), startAt: job.startAt || 0, day: job.day || "" });
  b.update(room, { busy: other(who), busyAt: Date.now(), busyJob: next.id });
  await b.commit();
}

const opt = (key) => ({ document: "seoyun/talk/jobs/{id}", region: "asia-northeast3", secrets: [key], timeoutSeconds: 300, maxInstances: 3, memory: "512MiB" });
exports.talkClaude = onDocumentCreated(opt("ANTHROPIC_API_KEY"), (event) => runJob(event, "claude"));
exports.talkGpt = onDocumentCreated(opt("OPENAI_API_KEY"), (event) => runJob(event, "gpt"));
module.exports = { talkClaude: exports.talkClaude, talkGpt: exports.talkGpt };
Object.defineProperty(module.exports, "_test", { value: { buildTurns, sayGpt, sayClaude, runJob }, enumerable: false });

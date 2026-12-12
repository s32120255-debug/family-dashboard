/* 🔁 국어 꺼내기 — 국어 앱에 한 줄로 붙이는 고리 (엄마 12/10 OK)
   그날 처음 여는 국어 앱(독서클럽·문학 개념어·…)이 로그인되면, 오늘 꺼낼 것이 남았을 때 앱 위에 꺼내기 화면을 먼저 띄워요.
   다 하면(또는 「이제 오늘 공부로」) 닫혀서 그 앱이 그대로 보여요. 하루 한 번. 엄마 미리보기·리포트 주소(#try #mom #admin)에서는 안 떠요.
   붙이는 법: 앱 맨 아래에 <script type="module" src="../ko-recall/hook.js?v=1"></script> (또는 import()) */
import { prepare, run, needToday, today } from './core.js?v=2';
window.koRecallOn = true;   /* 문학 개념어 앱은 이게 켜지면 자기 다시 꺼내기를 꺼요(꺼내기로 합침) */
const V = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const SIHUN = '83afd7e83abd2cf0';
const h16 = async (x) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
const skipHash = () => /^#(try|mom|admin|parent)/.test(location.hash) || /[?&](try|preview)=/.test(location.search);

(async () => {
  if (skipHash()) return;
  const [A, U, F] = await Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js')]);
  /* 앱이 Firebase를 켤 때까지 기다려요(최대 30초) */
  for (let i = 0; i < 100 && !A.getApps().length; i++) await new Promise((r) => setTimeout(r, 300));
  if (!A.getApps().length) return;
  const app = A.getApp(), auth = U.getAuth(app), fs = F.getFirestore(app);
  let started = false;
  U.onAuthStateChanged(auth, async (u) => {
    if (!u || started || skipHash()) return;
    started = true;
    const TABLET = Math.min(screen.width || 0, screen.height || 0) >= 600;
    const isS = (await h16('u-' + String(u.email || '').toLowerCase().replace(/[^a-z0-9]/g, '_'))) === SIHUN;
    /* 엄마 12/12 「모든 곳에 시훈 기록(스피드연산 빼고)」: 어느 기기·계정으로 들어와도 시훈 기록 */
    const id = 's-' + SIHUN;
    let P; try { P = await prepare(F, fs, id) } catch (e) { return }
    if (skipHash() || !needToday(P.rec, P.avail)) return;
    if (!today(P.rec, P.avail)) return;
    P.save(P.rec).catch(() => { });
    run({ rec: P.rec, save: (r) => P.save(r).catch(() => { }), exitLabel: '이제 오늘 공부로' });
  });
})().catch(() => { });

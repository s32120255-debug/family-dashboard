package kr.kmsysh.sihunlock

import android.Manifest
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.lifecycle.lifecycleScope
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

const val WEB_LOGIN = "https://kmsysh-fa740.web.app/applogin/"

class MainActivity : AppCompatActivity() {
    private lateinit var auth: Auth
    private lateinit var msg: TextView
    private lateinit var loginBox: LinearLayout
    private lateinit var tt: TimetableView
    private lateinit var timerBox: LinearLayout
    private lateinit var timerBig: TextView
    private lateinit var timerSub: TextView
    private lateinit var micBtn: Button
    private lateinit var morningBox: LinearLayout
    private lateinit var doneBtn: Button
    private lateinit var aiText: TextView
    private val speech = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { r ->
        val said = r.data?.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS) ?: return@registerForActivityResult
        val first = said.firstOrNull() ?: return@registerForActivityResult
        val ans = doCommand(WakeListener.command(first)?.ifBlank { null } ?: first)
        if (ans == null) msg.text = "「$first」 — 못 알아들었어요."
        else if (ans.isNotEmpty()) { msg.text = ans; speak(ans) }
    }
    /** 짧은 타이머 말(「10분」「타이머 5분」)은 바로, 나머지는 AI에게 */
    private fun quickTimer(said: String): Int? {
        val t = said.replace(Regex("[\\s.,!?]"), "").replace(Regex("(타이머|맞춰|해|줘|줄래|주세요|부탁해|알려|뒤에|후에|있다가|만)"), "")
        val sec = VoiceTimer.seconds(said) ?: return null
        return if (t.length <= 8 && !t.contains("할게")) sec else null
    }
    /** 말 한 마디 처리(버튼·오냥아 공통). 대답할 말을 돌려줘요(못 알아들으면 null). */
    private fun doCommand(said: String): String? {
        val t = said.replace(" ", "")
        if (Alarms.timer(this) != null && (t.contains("타이머취소") || t == "취소" || t.contains("타이머꺼") || t.contains("그만"))) {
            Alarms.cancelTimer(this); showTimer(); return "타이머 껐어"
        }
        if (Morning.active(this)) {
            val hit = Morning.match(Morning.left(this), said)
            if (hit != null) {
                Morning.toggle(this, hit, true); msg.text = "「$hit」 체크했어요."; showMorning()
                val left = Morning.left(this)
                return if (left.isEmpty()) "$hit 끝. 아침 할 일 다 했어!" else "$hit 끝. 남은 건 ${left.size}개"
            }
        }
        val sec = quickTimer(said)
        if (sec != null) return timerNow(sec)
        if (!auth.signedIn) return null
        askAI(said)
        return ""
    }
    private fun timerNow(sec: Int): String? {
        if (!Alarms.canExact(this)) { askPermission(); return null }
        Alarms.startTimer(this, sec); msg.text = ""; showTimer()
        return "${VoiceTimer.label(sec)} 타이머 시작할게"
    }

    /** AI에게 묻기(sy 12/16): 대답을 화면에 쓰고 목소리로 읽어요. 할 일(타이머·끝남 등)은 이 폰에서 해요. */
    private fun askAI(said: String) {
        aiText.visibility = View.VISIBLE
        aiText.text = "「$said」\n생각하는 중…"
        lifecycleScope.launch {
            val r = withContext(Dispatchers.IO) { runCatching { VoiceAI.ask(this@MainActivity, auth, said) } }
            val rep = r.getOrNull()
            if (rep == null) {
                // 인터넷·서버가 안 되면 예전처럼 타이머만
                val sec = VoiceTimer.seconds(said)
                val ans = if (sec != null) timerNow(sec) ?: "타이머를 못 맞췄어" else "지금은 대답을 못 해. 인터넷을 확인해 줘"
                aiText.text = "「$said」\n$ans"
                speak(ans); return@launch
            }
            val extra = act(rep)
            val say = rep.say.ifBlank { extra ?: "응" }
            aiText.text = "「$said」\n" + rep.show.ifBlank { say }
            speak(say, 10_000)
        }
    }

    /** AI가 고른 할 일. 못 하면 대신 말할 글을 돌려줘요. */
    private fun act(rep: VoiceAI.Reply): String? {
        when (rep.act) {
            "timer" -> if (rep.sec > 0) return timerNow(rep.sec).let { if (it == null) "타이머를 못 맞췄어" else null }
            "cancel_timer" -> { Alarms.cancelTimer(this); showTimer() }
            "started" -> Alarms.cancelCheck(this)
            "done" -> {
                val nm = nowMinutes()
                val l = Done.items(this).filter { it.s != null && it.s!! <= nm && it.doneAt == null }
                val hit = l.lastOrNull { it.title == rep.item } ?: l.lastOrNull { rep.item.isNotBlank() && (it.title.contains(rep.item) || rep.item.contains(it.title)) }
                    ?: return "${rep.item} 일정을 못 찾았어"
                Done.mark(this, hit, nm); Done.changed(this); lastKey = ""; showAll()
            }
        }
        return null
    }

    private var speaker: android.speech.tts.TextToSpeech? = null
    private fun speak(text: String, follow: Long = 0L) {
        val w = wake
        if (w != null && wakeOn()) { w.say(text, follow); return }
        val s = speaker
        if (s != null) { s.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "m"); return }
        speaker = android.speech.tts.TextToSpeech(this) { st ->
            if (st == android.speech.tts.TextToSpeech.SUCCESS) speaker?.apply { language = java.util.Locale.KOREAN; speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "m") }
        }
    }

    /** 「끝남」 버튼(sy 12/16): 지금 칸을 끝난 걸로(이 폰에만) */
    private fun markDone(it: Item) {
        Done.mark(this, it); Done.changed(this)
        msg.text = "「${it.title}」 끝남으로 표시했어요. (잘못 눌렀으면 아래 작은 글씨 「끝남 취소」)"
        lastKey = ""; showAll()
    }
    private var wake: WakeListener? = null
    private lateinit var wakeStatus: TextView
    private val micPerm = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) startWake() else { msg.text = "마이크를 허락해야 「오냥아」를 들을 수 있어요."; wakeStatus.text = "마이크 권한 없음 → 설정 > 애플리케이션 > 시훈 시간표 > 권한 > 마이크 허용" }
    }
    private fun wakeOn() = getSharedPreferences("alarm", MODE_PRIVATE).getBoolean("wake", true)
    private fun startWake() {
        if (!auth.signedIn) return
        if (!wakeOn()) { wakeStatus.text = "「오냥아」 듣기 꺼짐(아래 작은 글씨에서 켜기)"; return }
        wakeStatus.text = "「오냥아」 듣기 준비 중…"
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { micPerm.launch(Manifest.permission.RECORD_AUDIO); return }
        if (wake == null) wake = WakeListener(this) { c -> doCommand(c) }.also { w -> w.onHeard = { r -> msg.text = "들은 말: $r" }; w.onStatus = { st -> wakeStatus.text = st } }
        wake?.start()
    }
    private lateinit var scroll: ScrollView
    private lateinit var links: LinearLayout
    private val tick = android.os.Handler(android.os.Looper.getMainLooper())
    private var lastKey = ""
    private var scrolled = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        auth = Auth(this)
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) // 집에 세워 두는 시간표라 화면을 켜 둬요
        window.statusBarColor = Color.WHITE; window.navigationBarColor = Color.WHITE
        val dp = resources.displayMetrics.density
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.WHITE) }

        // 로그인 전에만 보이는 큰 버튼
        loginBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding((20 * dp).toInt(), (40 * dp).toInt(), (20 * dp).toInt(), 0) }
        fun big(label: String, filled: Boolean, on: () -> Unit) = Button(this).apply {
            text = label; textSize = 20f; isAllCaps = false; typeface = Typeface.DEFAULT_BOLD
            setTextColor(if (filled) Color.WHITE else Color.BLACK)
            background = GradientDrawable().apply { setColor(if (filled) Color.BLACK else Color.WHITE); cornerRadius = 14 * dp; setStroke((2 * dp).toInt(), Color.BLACK) }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (60 * dp).toInt()).apply { topMargin = (14 * dp).toInt() }
            setOnClickListener { on() }
        }
        loginBox.addView(TextView(this).apply { text = "시훈 시간표"; textSize = 28f; typeface = Typeface.DEFAULT_BOLD; setTextColor(Color.BLACK) })
        loginBox.addView(big("브라우저로 로그인 (가족 구글 계정)", true) { webLogin() })
        loginBox.addView(big("구글로 로그인 (폰)", false) { signIn() })
        col.addView(loginBox)

        // 맨 위: 말로 맞추는 타이머(남은 시간 크게)
        timerBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding((16 * dp).toInt(), (12 * dp).toInt(), (16 * dp).toInt(), (4 * dp).toInt()) }
        timerBig = TextView(this).apply { textSize = 56f; typeface = Typeface.DEFAULT_BOLD; setTextColor(Color.BLACK); gravity = Gravity.CENTER }
        timerSub = TextView(this).apply { textSize = 15f; setTextColor(Color.parseColor("#555555")); gravity = Gravity.CENTER
            setOnClickListener { if (Alarms.timer(this@MainActivity) != null) { Alarms.cancelTimer(this@MainActivity); showTimer() } } }
        micBtn = big("🎤 말하기 (「오냥아」 부르고 말해도 돼요)", false) { listen() }.apply { textSize = 16f; layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (46 * dp).toInt()).apply { topMargin = (8 * dp).toInt() } }
        wakeStatus = TextView(this).apply { textSize = 12f; setTextColor(Color.parseColor("#888888")); gravity = Gravity.CENTER }
        doneBtn = big("끝남", false) {}.apply { textSize = 18f; layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (54 * dp).toInt()).apply { topMargin = (8 * dp).toInt() } }
        aiText = TextView(this).apply { textSize = 17f; setTextColor(Color.BLACK); setPadding(0, (10 * dp).toInt(), 0, (4 * dp).toInt()); visibility = View.GONE
            setOnClickListener { visibility = View.GONE } }
        timerBox.addView(timerBig); timerBox.addView(timerSub); timerBox.addView(doneBtn); timerBox.addView(micBtn); timerBox.addView(wakeStatus); timerBox.addView(aiText)
        col.addView(timerBox)
        morningBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding((16 * dp).toInt(), (8 * dp).toInt(), (16 * dp).toInt(), (8 * dp).toInt()) }
        col.addView(morningBox)
        tt = TimetableView(this).apply { hidePast = true }
        col.addView(tt)
        msg = TextView(this).apply { textSize = 14f; setTextColor(Color.parseColor("#444444")); setPadding((16 * dp).toInt(), (8 * dp).toInt(), (16 * dp).toInt(), 0) }
        col.addView(msg)
        // 아주 작은 설정 글자들(맨 아래)
        links = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding((16 * dp).toInt(), (24 * dp).toInt(), (16 * dp).toInt(), (24 * dp).toInt()) }
        col.addView(links)
        scroll = ScrollView(this).apply { setBackgroundColor(Color.WHITE); addView(col) }
        setContentView(scroll)

        showAll()
        if (auth.signedIn) { if (Alarms.lockOn(this) || Alarms.enabled(this) || Widgets.any(this)) Updater.startPeriodic(this); fetch() }
        handleLogin(intent)
    }

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); handleLogin(intent) }

    /** 브라우저 로그인에서 돌아왔을 때(sihunlock://login#rt=…&email=…) */
    private fun handleLogin(i: Intent?) {
        val u = i?.data ?: return
        if (u.scheme != "sihunlock" || u.host != "login") return
        setIntent(Intent(this, MainActivity::class.java))
        val q = (u.encodedFragment ?: "").split("&").mapNotNull { kv ->
            val j = kv.indexOf('='); if (j < 0) null else kv.substring(0, j) to Uri.decode(kv.substring(j + 1))
        }.toMap()
        val rt = q["rt"]; if (rt.isNullOrBlank()) { msg.text = "로그인 정보를 받지 못했어요. 다시 해 주세요."; return }
        msg.text = "로그인하는 중…"
        lifecycleScope.launch {
            try {
                withContext(Dispatchers.IO) { auth.signInWithRefresh(rt, q["email"] ?: "") }
                showAll(); msg.text = "로그인했어요. 아래 「알람 꺼짐」을 눌러 알람을 켜 주세요."
                fetch()
            } catch (e: Exception) {
                refresh(); msg.text = "로그인하지 못했어요.\n[${e.javaClass.simpleName}: ${e.message?.take(200)}]"
            }
        }
    }

    override fun onResume() {
        super.onResume(); scrolled = false; showAll()
        if (auth.signedIn) fetch()
        startWake()
        tick.removeCallbacksAndMessages(null)
        tick.post(object : Runnable { override fun run() { showTimetable(); showMorning(); tick.postDelayed(this, 30_000) } })
        tick.post(object : Runnable { override fun run() { showTimer(); tick.postDelayed(this, 1_000) } })
    }

    override fun onPause() { tick.removeCallbacksAndMessages(null); wake?.stop(); super.onPause() }
    override fun onDestroy() { wake?.shutdown(); speaker?.shutdown(); super.onDestroy() }

    private fun refresh() = showAll()

    /** 아침 모드: 아침 시간에 남은 할 일을 큰 줄로(누르면 체크/해제) */
    private fun showMorning() {
        if (!::morningBox.isInitialized) return
        morningBox.removeAllViews()
        if (!auth.signedIn || !Morning.active(this)) { morningBox.visibility = View.GONE; return }
        val items = Morning.items(this); val done = Morning.done(this)
        if (items.all { it in done }) { morningBox.visibility = View.GONE; return }
        morningBox.visibility = View.VISIBLE
        val dp = resources.displayMetrics.density
        morningBox.addView(TextView(this).apply {
            text = "아침 할 일 · ${Morning.end(this@MainActivity)?.let { hm(it) } ?: ""}까지"; textSize = 22f; typeface = Typeface.DEFAULT_BOLD; setTextColor(Color.BLACK)
        })
        for (it in items) {
            val ok = it in done
            morningBox.addView(TextView(this).apply {
                text = (if (ok) "☑  " else "☐  ") + it; textSize = 30f; typeface = Typeface.DEFAULT_BOLD
                setTextColor(Color.parseColor(if (ok) "#aaaaaa" else "#000000"))
                if (ok) paintFlags = paintFlags or android.graphics.Paint.STRIKE_THRU_TEXT_FLAG
                setPadding(0, (10 * dp).toInt(), 0, (10 * dp).toInt())
                setOnClickListener { _ -> Morning.toggle(this@MainActivity, it); showMorning() }
            })
        }
        morningBox.addView(TextView(this).apply {
            text = "위 「🎤 말로」를 누르고 「양치 끝」처럼 말해도 돼요"; textSize = 13f; setTextColor(Color.parseColor("#777777"))
        })
    }

    /** 아침 할 일·시간 고치기(이 폰에만 저장) */
    private fun editMorning() {
        val dp = resources.displayMetrics.density
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding((20 * dp).toInt(), (8 * dp).toInt(), (20 * dp).toInt(), 0) }
        fun et(hint: String, v: String?, multi: Boolean = false) = android.widget.EditText(this).apply {
            this.hint = hint; setText(v ?: ""); if (multi) { minLines = 5; gravity = Gravity.TOP } else isSingleLine = true
        }
        val st = et("시작 (예: 07:00)", Morning.start(this)); val en = et("끝 (예: 08:20)", Morning.end(this))
        val list = et("할 일을 한 줄에 하나씩", Morning.items(this).joinToString("\n"), true)
        box.addView(TextView(this).apply { text = "아침 시간" }); box.addView(st); box.addView(en)
        box.addView(TextView(this).apply { text = "할 일 (한 줄에 하나)" }); box.addView(list)
        android.app.AlertDialog.Builder(this).setTitle("아침 할 일").setView(box)
            .setPositiveButton("저장") { _, _ ->
                fun norm(t: String): String? { val m = Regex("^(\\d{1,2})[:시 ]?(\\d{2})?").find(t.trim()) ?: return null
                    val h = m.groupValues[1].toInt(); val mi = m.groupValues[2].ifEmpty { "0" }.toInt(); return if (h < 24 && mi < 60) "%02d:%02d".format(h, mi) else null }
                Morning.setItems(this, list.text.toString().lines().map { it.trim() }.filter { it.isNotEmpty() })
                Morning.setWindow(this, norm(st.text.toString()), norm(en.text.toString()))
                showMorning(); showLinks()
            }.setNegativeButton("취소", null).show()
    }

    private fun listen() {
        wake?.stop() // 버튼으로 들을 땐 계속 듣기를 잠깐 멈춤(onResume에서 다시)
        val i = Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "ko-KR")
            .putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, "예: 「10분」, 「양치 끝」")
        runCatching { speech.launch(i) }.onFailure { msg.text = "이 폰에서 음성 인식을 못 찾았어요. 「Google」 앱이 있어야 해요." }
    }

    /** 맨 위 칸: 평소엔 지금 일정 남은 시간, 말로 타이머를 맞추면 그 타이머 남은 시간(sy 12/16) */
    private fun showTimer() {
        if (!::timerBox.isInitialized) return
        timerBox.visibility = if (auth.signedIn) View.VISIBLE else View.GONE
        fun clock(left: Long) = if (left >= 3600) "%d:%02d:%02d".format(left / 3600, left % 3600 / 60, left % 60) else "%d:%02d".format(left / 60, left % 60)
        val cur = if (auth.signedIn) nowNext(Done.items(this), nowMinutes()).now else null
        doneBtn.visibility = if (cur != null) View.VISIBLE else View.GONE
        if (cur != null) { doneBtn.text = "✓ ${cur.title} 끝남"; doneBtn.setOnClickListener { markDone(cur) } }
        val t = Alarms.timer(this)
        timerSub.isClickable = t != null
        timerSub.paintFlags = if (t != null) timerSub.paintFlags or android.graphics.Paint.UNDERLINE_TEXT_FLAG else timerSub.paintFlags and android.graphics.Paint.UNDERLINE_TEXT_FLAG.inv()
        if (t != null) {
            timerBig.text = clock(((t.first - System.currentTimeMillis()) / 1000).coerceAtLeast(0))
            timerSub.text = "🎤 ${t.second} 타이머 · 누르면 취소"
            timerBig.visibility = View.VISIBLE; timerSub.visibility = View.VISIBLE
            return
        }
        val c = Cache.load(this)
        val items = if (c != null) Done.items(this) else emptyList()
        val now = java.time.LocalTime.now()
        val sec = now.toSecondOfDay()
        val nn = nowNext(items, nowMinutes(now))
        when {
            nn.now != null -> { timerBig.text = clock((nn.now.e!! * 60L - sec).coerceAtLeast(0)); timerSub.text = "${nn.now.title} 남은 시간" }
            nn.next != null -> { timerBig.text = clock((nn.next.s!! * 60L - sec).coerceAtLeast(0)); timerSub.text = "${nn.next.title} 시작까지" }
            else -> { timerBig.text = ""; timerSub.text = "" }
        }
        timerBig.visibility = if (timerBig.text.isEmpty()) View.GONE else View.VISIBLE
        timerSub.visibility = timerBig.visibility
    }

    private fun showAll() {
        loginBox.visibility = if (auth.signedIn) View.GONE else View.VISIBLE
        tt.visibility = if (auth.signedIn) View.VISIBLE else View.GONE
        lastKey = ""; showTimetable(); showLinks(); showTimer(); showMorning()
    }

    /** 시간표 그림: 바뀐 게 있을 때만 다시 그려요(이북 화면 깜빡임 줄이기) */
    private fun showTimetable() {
        if (!auth.signedIn) return
        val c = Cache.load(this) ?: return
        val d = java.time.LocalDate.now()
        val items = applyDone(itemsFor(d, c.first, c.second), Done.load(this, d))
        val nm = nowMinutes()
        val nn = nowNext(items, nm)
        val pastCount = items.count { it.e != null && nm >= it.e!! }
        val key = listOf(d, items, nn.now, pastCount).toString()
        if (key == lastKey) return
        lastKey = key
        tt.color = !Alarms.mono(this)
        tt.set(d, items, nm)
        if (!scrolled) { scrolled = true; tt.post { scroll.scrollTo(0, 0) } }
    }

    private fun showLinks() {
        links.removeAllViews()
        if (!auth.signedIn) return
        val dp = resources.displayMetrics.density
        fun small(t: String, on: (() -> Unit)?) = TextView(this).apply {
            text = t; textSize = 13f; setTextColor(Color.parseColor(if (on != null) "#555555" else "#888888"))
            setPadding(0, (6 * dp).toInt(), 0, (6 * dp).toInt())
            if (on != null) { paintFlags = paintFlags or android.graphics.Paint.UNDERLINE_TEXT_FLAG; setOnClickListener { on() } }
        }
        val on = Alarms.enabled(this)
        val missing = if (on) missingPermission() else null
        if (missing != null) links.addView(small("⚠ $missing (눌러서 허락)") { askPermission() })
        val done = Done.load(this)
        for (k in done.keys) links.addView(small("끝남 취소: ${k.substringAfter('|')}") { Done.unmark(this, k); Done.changed(this); msg.text = ""; lastKey = ""; showAll() })
        links.addView(small(if (on) "알람 켜짐 · 다음 ${Alarms.nextText(this) ?: "없음"} (누르면 끄기)" else "알람 꺼짐 (누르면 켜기)") { toggleAlarm() })
        if (on) links.addView(small("시험 알람 (10초 뒤)") {
            if (!Alarms.canExact(this)) askPermission() else { Alarms.test(this); msg.text = "10초 뒤에 울려요." }
        })
        links.addView(small(if (wakeOn()) "「오냥아」 듣기: 켜짐 (누르면 끄기)" else "「오냥아」 듣기: 꺼짐 (누르면 켜기)") {
            getSharedPreferences("alarm", MODE_PRIVATE).edit().putBoolean("wake", !wakeOn()).apply()
            if (wakeOn()) startWake() else { wake?.stop(); wakeStatus.text = "" }
            showLinks()
        })
        links.addView(small(if (Alarms.voice(this)) "알람 소리: 목소리 (누르면 벨소리)" else "알람 소리: 벨소리 (누르면 목소리)") {
            Alarms.setVoice(this, !Alarms.voice(this)); showLinks()
        })
        if (Morning.ENABLED) links.addView(small("아침 할 일 고치기" + (Morning.start(this)?.let { " (${hm(it)}~${Morning.end(this)?.let { e -> hm(e) } ?: ""})" } ?: "")) { editMorning() })
        links.addView(small("시간표 고치기 (우리집 기지 요일별 일정, 관리자)") {
            msg.text = "고치고 이 앱으로 돌아오면 바로 반영돼요."
            runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://kmsysh-fa740.web.app/#week"))) }
        })
        links.addView(small("시간표 새로 읽기") { msg.text = "읽는 중…"; fetch(true) })
        links.addView(small(if (Alarms.lockOn(this)) "잠금화면에도 시간표 (켜짐, 누르면 끄기)" else "잠금화면에도 시간표 (꺼짐, 누르면 켜기)") {
            if (Alarms.lockOn(this)) { Updater.stopLock(this); msg.text = "잠금화면을 원래대로 돌렸어요."; showLinks() }
            else { Alarms.setLockOn(this, true); updateNow() }
        })
        links.addView(small(if (Alarms.mono(this)) "흑백 화면 (이북용, 누르면 색 있게)" else "색 화면 (누르면 흑백·이북용)") {
            Alarms.setMono(this, !Alarms.mono(this)); lastKey = ""; showTimetable(); showLinks()
            if (Alarms.lockOn(this)) updateNow()
        })
        if (!Widgets.any(this)) links.addView(small("홈 화면에 시간표 위젯 넣기: 홈 화면 빈 곳을 길게 눌러 「위젯」 → 시훈 시간표", null))
        links.addView(small("로그아웃 (${auth.email ?: ""})") {
            Alarms.setEnabled(this, false); Updater.stopAll(this); auth.signOut(); msg.text = "로그아웃했어요."; showAll()
        })
    }

    private fun webLogin() {
        msg.text = "브라우저에서 로그인하면 이 앱으로 돌아와요."
        runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(WEB_LOGIN))) }
            .onFailure { msg.text = "브라우저를 열지 못했어요. 브라우저에서 $WEB_LOGIN 을 열어 주세요." }
    }

    /** 알람이 제대로 울리려면 필요한데 아직 없는 권한(없으면 null) */
    private fun missingPermission(): String? = when {
        !Alarms.canExact(this) -> "정확한 시각 알람 권한이 꺼져 있어요."
        Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED -> "알림 권한이 꺼져 있어요(알람 화면을 띄우는 데 필요해요)."
        !Alarms.canFullScreen(this) -> "전체화면 알림 권한이 꺼져 있어요(잠금화면 위로 알람 화면을 띄우는 데 필요해요)."
        else -> null
    }

    private fun askPermission() {
        when {
            !Alarms.canExact(this) && Build.VERSION.SDK_INT >= 31 ->
                startActivity(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:$packageName")))
            Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED ->
                requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
            !Alarms.canFullScreen(this) && Build.VERSION.SDK_INT >= 34 ->
                startActivity(Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:$packageName")))
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        refresh()
    }

    private fun toggleAlarm() {
        val on = !Alarms.enabled(this)
        Alarms.setEnabled(this, on)
        if (on) {
            Updater.startPeriodic(this)
            if (missingPermission() != null) askPermission()
            fetch()
        } else if (!Alarms.lockOn(this) && !Widgets.any(this)) {
            androidx.work.WorkManager.getInstance(this).cancelUniqueWork("lock-periodic")
        }
        showLinks()
    }

    /** 시간표를 새로 읽고 알람을 다시 잡아요(잠금화면을 쓰는 폰이면 그림도). */
    private fun fetch(say: Boolean = false) {
        lifecycleScope.launch {
            withContext(Dispatchers.IO) { runCatching { Updater.run(this@MainActivity, auth) } }
            val err = getSharedPreferences("state", MODE_PRIVATE).getString("lastError", null)
            msg.text = if (err != null) "시간표를 읽지 못했어요. [$err]" else if (say) "새로 읽었어요." else ""
            lastKey = ""; showTimetable(); showLinks()
        }
    }

    private fun signIn() {
        msg.text = "로그인하는 중…"
        lifecycleScope.launch {
            try {
                val req = GetCredentialRequest.Builder()
                    .addCredentialOption(GetSignInWithGoogleOption.Builder(Fb.WEB_CLIENT_ID).build()).build()
                val res = CredentialManager.create(this@MainActivity).getCredential(this@MainActivity, req)
                val c = res.credential
                if (c !is CustomCredential || c.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) throw IllegalStateException("구글 계정 정보가 아니에요")
                val idToken = GoogleIdTokenCredential.createFrom(c.data).idToken
                withContext(Dispatchers.IO) { auth.signInWithGoogle(idToken) }
                showAll(); msg.text = "로그인했어요. 아래 「알람 꺼짐」을 눌러 알람을 켜 주세요."
                fetch()
            } catch (e: GetCredentialCancellationException) {
                msg.text = "로그인을 취소했어요."
            } catch (e: Exception) {
                msg.text = "로그인하지 못했어요.\n[${e.javaClass.simpleName}: ${e.message?.take(200)}]"
            }
        }
    }

    private fun updateNow() {
        msg.text = "잠금화면 그리는 중…"
        lifecycleScope.launch {
            try {
                val bmp: Bitmap? = withContext(Dispatchers.IO) { Updater.run(this@MainActivity, auth, force = true) }
                Updater.startPeriodic(this@MainActivity)
                msg.text = if (bmp == null) "시간표를 읽지 못했어요. [${getSharedPreferences("state", MODE_PRIVATE).getString("lastError", null) ?: "알 수 없음"}]"
                    else "잠금화면을 바꿨어요. 화면을 껐다 켜서 확인해 보세요."
            } catch (e: Exception) {
                // 크레마 같은 이북은 잠금화면 바꾸기를 막아 둬요.
                Alarms.setLockOn(this@MainActivity, false)
                msg.text = "이 기기는 잠금화면을 바꿀 수 없어요. 대신 이 앱을 열어 두면 화면이 꺼지지 않고 시간표가 계속 보여요."
            }
            showLinks()
        }
    }
}

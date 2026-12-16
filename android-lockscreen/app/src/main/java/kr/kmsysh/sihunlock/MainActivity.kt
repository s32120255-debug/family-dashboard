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
    private lateinit var font: Typeface
    private lateinit var status: TextView
    private lateinit var msg: TextView
    private lateinit var loginBtn: Button
    private lateinit var webLoginBtn: Button
    private lateinit var alarmBtn: Button
    private lateinit var permBtn: Button
    private lateinit var testBtn: Button
    private lateinit var alarmInfo: TextView
    private lateinit var nowBtn: Button
    private lateinit var monoBtn: Button
    private lateinit var stopBtn: Button
    private lateinit var preview: ImageView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        auth = Auth(this)
        font = Typeface.createFromAsset(assets, "fonts/YeonSung-Regular.ttf")
        val dp = resources.displayMetrics.density
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((20 * dp).toInt(), (28 * dp).toInt(), (20 * dp).toInt(), (28 * dp).toInt())
        }
        fun tv(size: Float, color: String) = TextView(this).apply { typeface = font; textSize = size; setTextColor(Color.parseColor(color)); setPadding(0, (6 * dp).toInt(), 0, (6 * dp).toInt()) }
        fun btn(label: String, bg: String, fg: String = "#14141c") = Button(this).apply {
            text = label; typeface = font; textSize = 20f; isAllCaps = false; setTextColor(Color.parseColor(fg))
            background = GradientDrawable().apply { setColor(Color.parseColor(bg)); cornerRadius = 16 * dp; setStroke((2 * dp).toInt(), Color.BLACK) }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (56 * dp).toInt()).apply { topMargin = (12 * dp).toInt() }
        }
        fun header(t: String) = tv(24f, "#ffd34d").apply { text = t; setPadding(0, (28 * dp).toInt(), 0, 0) }
        col.addView(tv(30f, "#ecebf3").apply { text = "시훈 시간표" })
        status = tv(17f, "#9a99ad"); col.addView(status)
        loginBtn = btn("구글로 로그인 (가족 계정)", "#ffd34d"); col.addView(loginBtn)
        webLoginBtn = btn("브라우저로 로그인 (위 버튼이 안 될 때)", "#2a2a38", "#ecebf3"); col.addView(webLoginBtn)
        msg = tv(17f, "#ecebf3"); col.addView(msg)

        col.addView(header("시간표 알람"))
        col.addView(tv(15f, "#9a99ad").apply {
            text = "켜 두면 이 폰이 일정 시작 시각마다 1분 동안 울려요. 시간표를 고치면 15분 안에 알람도 따라 바뀌어요."
        })
        alarmBtn = btn("알람 켜기", "#3dd9a8"); col.addView(alarmBtn)
        permBtn = btn("알람 권한 허락하기", "#ff4d5e", "#ffffff"); col.addView(permBtn)
        alarmInfo = tv(17f, "#ecebf3"); col.addView(alarmInfo)
        testBtn = btn("시험 알람 (10초 뒤)", "#2a2a38", "#ecebf3"); col.addView(testBtn)

        col.addView(header("잠금화면"))
        nowBtn = btn("지금 잠금화면 바꾸기", "#3dd9a8"); col.addView(nowBtn)
        monoBtn = btn("", "#2a2a38", "#ecebf3"); col.addView(monoBtn)
        preview = ImageView(this).apply {
            adjustViewBounds = true; visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = (12 * dp).toInt() }
        }
        col.addView(preview)
        col.addView(tv(15f, "#9a99ad").apply {
            text = "일정이 바뀌면 보통 15분 안에 잠금화면도 바뀌어요. 일정이 시작하고 끝나는 시각에도 다시 그려요."
        })
        stopBtn = btn("잠금화면 그만 쓰기 (원래 배경으로)", "#2a2a38", "#ecebf3"); col.addView(stopBtn)
        setContentView(ScrollView(this).apply { setBackgroundColor(Color.parseColor("#14141c")); addView(col) })

        loginBtn.setOnClickListener {
            if (auth.signedIn) { Alarms.setEnabled(this, false); Updater.stopAll(this); auth.signOut(); refresh(); msg.text = "로그아웃했어요." } else signIn()
        }
        webLoginBtn.setOnClickListener {
            msg.text = "브라우저에서 로그인하면 이 앱으로 돌아와요."
            runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(WEB_LOGIN))) }
                .onFailure { msg.text = "브라우저를 열지 못했어요. 브라우저에서 $WEB_LOGIN 을 열어 주세요." }
        }
        alarmBtn.setOnClickListener { toggleAlarm() }
        permBtn.setOnClickListener { askPermission() }
        testBtn.setOnClickListener {
            if (!Alarms.canExact(this)) { askPermission(); return@setOnClickListener }
            Alarms.test(this); msg.text = "10초 뒤에 울려요. 화면을 꺼 두고 기다려 보세요."
        }
        nowBtn.setOnClickListener { Alarms.setLockOn(this, true); updateNow() }
        monoBtn.setOnClickListener {
            Alarms.setMono(this, !Alarms.mono(this)); refresh()
            if (auth.signedIn && Alarms.lockOn(this)) updateNow()
        }
        stopBtn.setOnClickListener {
            Updater.stopLock(this); preview.visibility = View.GONE
            msg.text = "잠금화면을 원래 배경으로 돌렸어요. 다시 쓰려면 「지금 잠금화면 바꾸기」를 눌러요."
        }
        refresh()
        if (auth.signedIn && (Alarms.lockOn(this) || Alarms.enabled(this))) { Updater.startPeriodic(this); fetch() }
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
                refresh(); msg.text = "로그인했어요. 이 폰에서 쓸 것(알람, 잠금화면)을 켜 주세요."
                fetch()
            } catch (e: Exception) {
                refresh(); msg.text = "로그인하지 못했어요.\n[${e.javaClass.simpleName}: ${e.message?.take(200)}]"
            }
        }
    }

    override fun onResume() { super.onResume(); if (::alarmInfo.isInitialized) refresh() }

    private fun refresh() {
        status.text = if (auth.signedIn) "로그인: ${auth.email}" else "로그인이 필요해요."
        loginBtn.text = if (auth.signedIn) "로그아웃" else "구글로 로그인 (가족 계정)"
        webLoginBtn.visibility = if (auth.signedIn) View.GONE else View.VISIBLE
        monoBtn.text = if (Alarms.mono(this)) "그림: 흑백 (이북용) → 색 있게 바꾸기" else "그림: 색 있음 → 흑백(이북용)으로 바꾸기"
        for (b in listOf(nowBtn, alarmBtn, testBtn)) { b.isEnabled = auth.signedIn; b.alpha = if (auth.signedIn) 1f else .4f }
        val on = Alarms.enabled(this)
        alarmBtn.text = if (on) "알람 끄기" else "알람 켜기"
        val missing = missingPermission()
        permBtn.visibility = if (on && missing != null) View.VISIBLE else View.GONE
        alarmInfo.text = buildString {
            if (!on) { append("알람이 꺼져 있어요."); return@buildString }
            if (missing != null) append("⚠ $missing\n")
            append("다음 알람: ${Alarms.nextText(this@MainActivity) ?: "없음(시간표에 시작 시각이 있는 일정이 없어요)"}")
            val c = Cache.load(this@MainActivity)
            if (c != null) {
                val today = alarmsFor(java.time.LocalDate.now(), c.first, c.second)
                append("\n\n오늘 울리는 시각")
                if (today.isEmpty()) append("\n(없음)")
                val nm = nowMinutes()
                for (a in today) append("\n${if (mins(a.start) <= nm) "· 지남 " else "· "}${ampm(a.start)}  ${a.label}")
            }
        }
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
        } else if (!Alarms.lockOn(this)) {
            androidx.work.WorkManager.getInstance(this).cancelUniqueWork("lock-periodic")
        }
        refresh()
    }

    /** 시간표를 새로 읽고 알람을 다시 잡아요(잠금화면을 쓰는 폰이면 그림도). */
    private fun fetch() {
        lifecycleScope.launch {
            withContext(Dispatchers.IO) { runCatching { Updater.run(this@MainActivity, auth) } }
            val err = getSharedPreferences("state", MODE_PRIVATE).getString("lastError", null)
            if (err != null) msg.text = "시간표를 읽지 못했어요.\n[$err]"
            refresh()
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
                refresh(); msg.text = "로그인했어요. 이 폰에서 쓸 것(알람, 잠금화면)을 켜 주세요."
                fetch()
            } catch (e: GetCredentialCancellationException) {
                msg.text = "로그인을 취소했어요."
            } catch (e: Exception) {
                msg.text = "로그인하지 못했어요.\n[${e.javaClass.simpleName}: ${e.message?.take(200)}]"
            }
        }
    }

    private fun updateNow() {
        msg.text = "일정을 읽고 그리는 중…"
        lifecycleScope.launch {
            try {
                val bmp: Bitmap? = withContext(Dispatchers.IO) { Updater.run(this@MainActivity, auth, force = true) }
                Updater.startPeriodic(this@MainActivity)
                if (bmp == null) {
                    val err = getSharedPreferences("state", MODE_PRIVATE).getString("lastError", null)
                    msg.text = "일정을 읽지 못했어요.\n[${err ?: "알 수 없음"}]"
                } else {
                    preview.setImageBitmap(bmp); preview.visibility = View.VISIBLE
                    msg.text = "잠금화면을 바꿨어요. 화면을 껐다 켜서 확인해 보세요."
                }
            } catch (e: Exception) {
                msg.text = "잠금화면을 바꾸지 못했어요.\n[${e.javaClass.simpleName}: ${e.message?.take(200)}]"
            }
            refresh()
        }
    }
}

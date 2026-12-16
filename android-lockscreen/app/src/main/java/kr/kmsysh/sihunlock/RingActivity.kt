package kr.kmsysh.sihunlock

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

/** 알람이 울릴 때 잠금화면 위로 뜨는 큰 화면(끄기 버튼 하나) */
class RingActivity : AppCompatActivity() {
    private lateinit var title: TextView
    private lateinit var time: TextView
    private lateinit var sub: TextView
    private var sr: android.speech.SpeechRecognizer? = null
    private val hh = android.os.Handler(android.os.Looper.getMainLooper())
    private val close = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) = finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
        else @Suppress("DEPRECATION") window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val font = Typeface.DEFAULT_BOLD // 이북에서도 또렷하게
        val dp = resources.displayMetrics.density
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            setPadding((24 * dp).toInt(), 0, (24 * dp).toInt(), 0)
            setBackgroundColor(Color.WHITE) // 흑백 이북(크레마)에서도 잘 보이게 흰 바탕·검은 글씨
        }
        time = TextView(this).apply { typeface = font; textSize = 44f; setTextColor(Color.BLACK); gravity = Gravity.CENTER }
        title = TextView(this).apply { typeface = font; textSize = 60f; setTextColor(Color.BLACK); gravity = Gravity.CENTER; setPadding(0, (12 * dp).toInt(), 0, (12 * dp).toInt()) }
        sub = TextView(this).apply { typeface = font; textSize = 26f; setTextColor(Color.parseColor("#444444")); gravity = Gravity.CENTER }
        val off = Button(this).apply {
            text = "알았어"; typeface = font; textSize = 32f; isAllCaps = false; setTextColor(Color.WHITE)
            background = GradientDrawable().apply { setColor(Color.BLACK); cornerRadius = 20 * dp }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (80 * dp).toInt()).apply { topMargin = (48 * dp).toInt() }
            setOnClickListener { stopService(Intent(this@RingActivity, RingService::class.java)); finish() }
        }
        col.addView(time); col.addView(title); col.addView(sub); col.addView(off)
        setContentView(col)
        show(intent)
        ContextCompat.registerReceiver(this, close, IntentFilter(CLOSE), ContextCompat.RECEIVER_NOT_EXPORTED)
    }

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); show(intent) }

    private fun show(i: Intent?) {
        title.text = i?.getStringExtra("label") ?: "일정"
        time.text = i?.getStringExtra("start")?.let { ampm(it) } ?: ""
        sub.text = if (i?.getBooleanExtra("once", false) == true) "" else "「알았어」라고 말하거나 눌러요"
    }

    override fun onResume() { super.onResume(); listen() }
    override fun onPause() { hh.removeCallbacksAndMessages(null); sr?.runCatching { cancel(); destroy() }; sr = null; super.onPause() }

    /** 「알았어」 듣기(마이크 허락돼 있을 때만) */
    private fun listen() {
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
        if (!android.speech.SpeechRecognizer.isRecognitionAvailable(this)) return
        if (sr == null) sr = android.speech.SpeechRecognizer.createSpeechRecognizer(this).apply {
            setRecognitionListener(object : android.speech.RecognitionListener {
                override fun onReadyForSpeech(p: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(r: Float) {}
                override fun onBufferReceived(b: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onPartialResults(p: Bundle?) {}
                override fun onEvent(t: Int, p: Bundle?) {}
                override fun onError(e: Int) { hh.postDelayed({ listen() }, 500) }
                override fun onResults(r: Bundle?) {
                    val l = r?.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION) ?: emptyList()
                    if (l.any { OK.containsMatchIn(it.replace(" ", "")) }) { stopService(Intent(this@RingActivity, RingService::class.java)); finish() }
                    else hh.postDelayed({ listen() }, 300)
                }
            })
        }
        val it = Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "ko-KR")
            .putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 5)
        runCatching { sr?.startListening(it) }
    }

    override fun onDestroy() { runCatching { unregisterReceiver(close) }; super.onDestroy() }

    companion object {
        const val CLOSE = "kr.kmsysh.sihunlock.CLOSE_RING"
        /** 「알았어」로 칠 말들 */
        val OK = Regex("알았어|알겠어|알았다|알겠습니다|알았습니다|네|응|시작했어|했어|오케이|그래")
    }
}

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
    private val close = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) = finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
        else @Suppress("DEPRECATION") window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val font = Typeface.createFromAsset(assets, "fonts/YeonSung-Regular.ttf")
        val dp = resources.displayMetrics.density
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            setPadding((24 * dp).toInt(), 0, (24 * dp).toInt(), 0)
            setBackgroundColor(Color.parseColor("#14141c"))
        }
        time = TextView(this).apply { typeface = font; textSize = 40f; setTextColor(Color.parseColor("#ffd34d")); gravity = Gravity.CENTER }
        title = TextView(this).apply { typeface = font; textSize = 52f; setTextColor(Color.parseColor("#ecebf3")); gravity = Gravity.CENTER; setPadding(0, (12 * dp).toInt(), 0, (12 * dp).toInt()) }
        val sub = TextView(this).apply { typeface = font; textSize = 22f; setTextColor(Color.parseColor("#9a99ad")); gravity = Gravity.CENTER; text = "시작할 시간이에요" }
        val off = Button(this).apply {
            text = "끄기"; typeface = font; textSize = 28f; isAllCaps = false; setTextColor(Color.parseColor("#14141c"))
            background = GradientDrawable().apply { setColor(Color.parseColor("#3dd9a8")); cornerRadius = 20 * dp; setStroke((2 * dp).toInt(), Color.BLACK) }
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
    }

    override fun onDestroy() { runCatching { unregisterReceiver(close) }; super.onDestroy() }

    companion object { const val CLOSE = "kr.kmsysh.sihunlock.CLOSE_RING" }
}

package kr.kmsysh.sihunlock

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * 시간표 알람(공폰용). 켜 두면 일정이 시작하는 시각마다 이 폰이 알람처럼 울려요.
 * - 알람은 늘 「다음 한 개」만 잡고, 울리면 그다음 것을 다시 잡아요.
 * - 시간표가 바뀌면 15분마다 읽어 오는 작업(LockWorker)이 다음 알람을 고쳐 잡아요.
 * - 울리는 동안에만 알림이 떠요(평소엔 알림 없음).
 */
object Alarms {
    private const val REQ_NEXT = 100
    private const val REQ_TEST = 101
    const val RING_SECONDS = 60

    private fun prefs(ctx: Context) = ctx.getSharedPreferences("alarm", Context.MODE_PRIVATE)
    fun enabled(ctx: Context) = prefs(ctx).getBoolean("on", false)
    fun setEnabled(ctx: Context, on: Boolean) {
        prefs(ctx).edit().putBoolean("on", on).apply()
        reschedule(ctx)
    }

    /** 잠금화면 배경도 바꿀지(시훈이 폰은 켜고, 공폰은 꺼도 돼요) */
    fun lockOn(ctx: Context) = prefs(ctx).getBoolean("lock",
        // 예전부터 잠금화면을 쓰던 폰(시훈이 폰)은 그대로 켜 두고, 새로 깐 폰은 꺼진 채로 시작
        ctx.getSharedPreferences("state", Context.MODE_PRIVATE).contains("setAt"))
    fun setLockOn(ctx: Context, on: Boolean) = prefs(ctx).edit().putBoolean("lock", on).apply()

    /** 잠금화면 그림을 흑백(이북용)으로 */
    fun mono(ctx: Context) = prefs(ctx).getBoolean("mono", false)
    fun setMono(ctx: Context, on: Boolean) = prefs(ctx).edit().putBoolean("mono", on).apply()

    fun canExact(ctx: Context): Boolean =
        Build.VERSION.SDK_INT < 31 || ctx.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()

    fun canFullScreen(ctx: Context): Boolean =
        Build.VERSION.SDK_INT < 34 || ctx.getSystemService(NotificationManager::class.java).canUseFullScreenIntent()

    /** 저장해 둔 시간표로 다음 알람을 다시 잡아요(인터넷 필요 없음). 잡은 알람을 돌려줘요. */
    fun reschedule(ctx: Context): AlarmAt? {
        val am = ctx.getSystemService(AlarmManager::class.java)
        val pi = firePi(ctx, REQ_NEXT, null, null)
        am.cancel(pi)
        val p = prefs(ctx)
        if (!enabled(ctx) || !canExact(ctx)) { p.edit().remove("nextAt").remove("nextLabel").apply(); return null }
        val (schedule, overrides, _) = Cache.load(ctx) ?: return null
        val a = nextAlarm(LocalDateTime.now(), schedule, overrides)
        if (a == null) { p.edit().remove("nextAt").remove("nextLabel").apply(); return null }
        val ms = a.at().atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        try {
            am.setAlarmClock(AlarmManager.AlarmClockInfo(ms, openPi(ctx)), firePi(ctx, REQ_NEXT, a.label, a.start))
        } catch (e: SecurityException) { return null }
        p.edit().putLong("nextAt", ms).putString("nextLabel", a.label).apply()
        return a
    }

    /** 시험 알람: 10초 뒤에 한 번 */
    fun test(ctx: Context) {
        val ms = System.currentTimeMillis() + 10_000
        val now = LocalDateTime.now().plusSeconds(10)
        try {
            ctx.getSystemService(AlarmManager::class.java)
                .setAlarmClock(AlarmManager.AlarmClockInfo(ms, openPi(ctx)), firePi(ctx, REQ_TEST, "시험 알람", "%02d:%02d".format(now.hour, now.minute)))
        } catch (_: SecurityException) { }
    }

    /** 말로 맞춘 타이머: sec 초 뒤 한 번 울림 */
    private const val REQ_TIMER = 102
    fun startTimer(ctx: Context, sec: Int) {
        val ms = System.currentTimeMillis() + sec * 1000L
        val t = LocalDateTime.now().plusSeconds(sec.toLong())
        try {
            ctx.getSystemService(AlarmManager::class.java).setAlarmClock(AlarmManager.AlarmClockInfo(ms, openPi(ctx)),
                firePi(ctx, REQ_TIMER, "타이머 ${VoiceTimer.label(sec)} 끝", "%02d:%02d".format(t.hour, t.minute)))
            prefs(ctx).edit().putLong("timerAt", ms).putString("timerLabel", VoiceTimer.label(sec)).apply()
        } catch (_: SecurityException) { }
    }
    fun cancelTimer(ctx: Context) {
        ctx.getSystemService(AlarmManager::class.java).cancel(firePi(ctx, REQ_TIMER, null, null))
        prefs(ctx).edit().remove("timerAt").remove("timerLabel").apply()
    }
    /** 남은 타이머(끝 시각 ms, 이름) — 없거나 지났으면 null */
    fun timer(ctx: Context): Pair<Long, String>? {
        val at = prefs(ctx).getLong("timerAt", 0)
        if (at <= System.currentTimeMillis()) return null
        return at to (prefs(ctx).getString("timerLabel", "") ?: "")
    }

    fun cancelAll(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java)
        am.cancel(firePi(ctx, REQ_NEXT, null, null)); am.cancel(firePi(ctx, REQ_TEST, null, null)); cancelTimer(ctx)
    }

    fun nextText(ctx: Context): String? {
        val p = prefs(ctx)
        val ms = p.getLong("nextAt", 0); if (ms == 0L) return null
        val t = java.time.Instant.ofEpochMilli(ms).atZone(ZoneId.systemDefault())
        val day = when (t.toLocalDate()) {
            LocalDate.now() -> "오늘"
            LocalDate.now().plusDays(1) -> "내일"
            else -> "${t.monthValue}/${t.dayOfMonth}"
        }
        return "$day ${ampm("%02d:%02d".format(t.hour, t.minute))} ${p.getString("nextLabel", "")}"
    }

    private fun firePi(ctx: Context, req: Int, label: String?, start: String?): PendingIntent {
        val i = Intent(ctx, AlarmReceiver::class.java).setAction("kr.kmsysh.sihunlock.RING$req")
        if (label != null) i.putExtra("label", label).putExtra("start", start)
        return PendingIntent.getBroadcast(ctx, req, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    private fun openPi(ctx: Context): PendingIntent =
        PendingIntent.getActivity(ctx, 0, Intent(ctx, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
}

/** 알람 시각이 되면: 울리기 시작 + 다음 알람 잡기 + 시간표 새로 읽기 */
class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        val label = intent.getStringExtra("label") ?: "일정"
        val start = intent.getStringExtra("start")
        runCatching {
            val s = Intent(ctx, RingService::class.java).putExtra("label", label).putExtra("start", start)
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(s) else ctx.startService(s)
        }
        Alarms.reschedule(ctx)
        WorkManager.getInstance(ctx).enqueue(OneTimeWorkRequestBuilder<LockWorker>().build())
    }
}

/** 폰을 다시 켜거나 시간이 바뀌면 다음 알람을 다시 잡아요. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        Alarms.reschedule(ctx)
        runCatching { Widgets.updateAll(ctx) }
        if (Auth(ctx).signedIn) Updater.startPeriodic(ctx)
    }
}

/** 울리는 동안만 도는 서비스(1분 뒤 저절로 멈춤) */
class RingService : Service() {
    private var player: MediaPlayer? = null
    private val h = Handler(Looper.getMainLooper())

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == STOP) { stopSelf(); return START_NOT_STICKY }
        val label = intent?.getStringExtra("label") ?: "일정"
        val start = intent?.getStringExtra("start")
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CH, "시간표 알람", NotificationManager.IMPORTANCE_HIGH).apply {
            setSound(null, null); enableVibration(false); description = "일정 시작 시각에 울리는 알람(울리는 동안만 떠요)"
        })
        val open = Intent(this, RingActivity::class.java).putExtra("label", label).putExtra("start", start)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val openPi = PendingIntent.getActivity(this, 1, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val stopPi = PendingIntent.getService(this, 2, Intent(this, RingService::class.java).setAction(STOP), PendingIntent.FLAG_IMMUTABLE)
        val n = NotificationCompat.Builder(this, CH)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(label)
            .setContentText((start?.let { ampm(it) + " " } ?: "") + "시작할 시간이에요")
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setFullScreenIntent(openPi, true)
            .setContentIntent(openPi)
            .setOngoing(true)
            .addAction(0, "끄기", stopPi)
            .build()
        if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        else startForeground(NID, n)
        // 화면이 켜져 있을 땐 전체화면이 안 뜰 수 있어서 직접 한 번 더 열어 봐요(막히면 알림으로만).
        runCatching { startActivity(open) }
        play()
        h.removeCallbacksAndMessages(null)
        h.postDelayed({ stopSelf() }, Alarms.RING_SECONDS * 1000L)
        return START_NOT_STICKY
    }

    private fun play() {
        player?.release()
        val uri = RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        player = runCatching {
            MediaPlayer().apply {
                setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                setDataSource(this@RingService, uri)
                isLooping = true
                prepare(); start()
            }
        }.getOrNull()
        vibrator().vibrate(VibrationEffect.createWaveform(longArrayOf(0, 800, 600), 0))
    }

    private fun vibrator(): Vibrator =
        if (Build.VERSION.SDK_INT >= 31) getSystemService(VibratorManager::class.java).defaultVibrator
        else @Suppress("DEPRECATION") getSystemService(Vibrator::class.java)

    override fun onDestroy() {
        h.removeCallbacksAndMessages(null)
        player?.runCatching { stop(); release() }; player = null
        vibrator().cancel()
        stopForeground(STOP_FOREGROUND_REMOVE)
        sendBroadcast(Intent(RingActivity.CLOSE).setPackage(packageName))
        super.onDestroy()
    }

    companion object {
        const val CH = "ring"
        const val NID = 7
        const val STOP = "kr.kmsysh.sihunlock.STOP"
    }
}

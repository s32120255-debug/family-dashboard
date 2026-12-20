package kr.kmsysh.sihunlock

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import org.json.JSONArray
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * 아침 모드(sy 12/16): 정한 시간(예 7:00~8:20) 동안 앱 맨 위에 아침 할 일을 한꺼번에 보여 줌.
 * 누르거나 「양치 끝」처럼 말하면 체크. 끝나기 10분 전에 남은 것만 목소리로 알려 줌. 다 하면 사라짐.
 * 할 일·시간은 이 폰 앱에서 바로 고쳐요(이 폰에만 저장).
 */
object Morning {
    /** sy 12/16: 이 방식은 아니라서 잠시 꺼 둠(아침은 따로 만들 예정) */
    const val ENABLED = false
    const val ACTION = "kr.kmsysh.sihunlock.MORNING"
    private const val REQ = 103
    private fun p(ctx: Context) = ctx.getSharedPreferences("morning", Context.MODE_PRIVATE)

    fun items(ctx: Context): List<String> = p(ctx).getString("items", null)?.let { s ->
        val a = JSONArray(s); (0 until a.length()).map { a.getString(it) } } ?: emptyList()
    fun setItems(ctx: Context, l: List<String>) { p(ctx).edit().putString("items", JSONArray(l).toString()).apply() }

    fun start(ctx: Context): String? = p(ctx).getString("start", null)
    fun end(ctx: Context): String? = p(ctx).getString("end", null)
    fun setWindow(ctx: Context, start: String?, end: String?) {
        p(ctx).edit().putString("start", start).putString("end", end).apply(); scheduleReminder(ctx)
    }

    /** 오늘 한 것(날짜가 바뀌면 비어요) */
    fun done(ctx: Context): Set<String> {
        val pr = p(ctx)
        if (pr.getString("doneDate", null) != LocalDate.now().toString()) return emptySet()
        return pr.getStringSet("done", emptySet()) ?: emptySet()
    }
    fun toggle(ctx: Context, item: String, on: Boolean? = null) {
        val d = done(ctx).toMutableSet()
        val v = on ?: (item !in d)
        if (v) d += item else d -= item
        p(ctx).edit().putString("doneDate", LocalDate.now().toString()).putStringSet("done", d).apply()
    }
    fun left(ctx: Context): List<String> { val d = done(ctx); return items(ctx).filter { it !in d } }

    /** 지금이 아침 시간인지(시작~끝, 할 일이 있을 때만) */
    fun active(ctx: Context, nm: Int = nowMinutes()): Boolean {
        if (!ENABLED) return false
        val s = start(ctx) ?: return false; val e = end(ctx) ?: return false
        return items(ctx).isNotEmpty() && nm >= mins(s) && nm < mins(e)
    }

    /** 말한 것 → 할 일 이름(띄어쓰기 무시, 서로 포함되면 맞음). 못 찾으면 null */
    fun match(items: List<String>, said: String): String? {
        val n = said.replace(" ", "")
        val core = n.replace("다했어", "").replace("했어요", "").replace("했어", "").replace("끝", "")
        return items.sortedByDescending { it.length }.firstOrNull {
            val k = it.replace(" ", "")
            k.isNotEmpty() && (n.contains(k) || (core.length >= 2 && k.contains(core)))
        }
    }

    /** 끝나기 10분 전 남은 것 알려 주기 알람(매일) */
    fun scheduleReminder(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java)
        val pi = PendingIntent.getBroadcast(ctx, REQ, Intent(ctx, AlarmReceiver::class.java).setAction(ACTION),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        am.cancel(pi)
        if (!ENABLED) return
        val e = end(ctx) ?: return
        if (items(ctx).isEmpty() || !Alarms.canExact(ctx)) return
        val m = (mins(e) - 10).coerceAtLeast(0)
        var at = LocalDate.now().atTime(m / 60, m % 60)
        if (!at.isAfter(LocalDateTime.now())) at = at.plusDays(1)
        val ms = at.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        val open = PendingIntent.getActivity(ctx, 0, Intent(ctx, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        try { am.setAlarmClock(AlarmManager.AlarmClockInfo(ms, open), pi) } catch (_: SecurityException) { }
    }
}

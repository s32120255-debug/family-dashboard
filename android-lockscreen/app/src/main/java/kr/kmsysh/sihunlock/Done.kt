package kr.kmsysh.sihunlock

import android.content.Context
import org.json.JSONObject
import java.time.LocalDate

/**
 * 「끝남」(sy 12/16): 일찍 들어오거나 일찍 끝나면 지금 칸을 끝난 걸로. 이 폰에만 저장(대시보드는 안 바뀜).
 * 끝난 일정은 지난 칸이 되고, 그 일정의 끝 알람은 안 울려요.
 */
object Done {
    private fun p(ctx: Context) = ctx.getSharedPreferences("done", Context.MODE_PRIVATE)

    fun load(ctx: Context, d: LocalDate = LocalDate.now()): Map<String, Int> {
        val o = runCatching { JSONObject(p(ctx).getString(d.toString(), "{}")!!) }.getOrNull() ?: return emptyMap()
        return o.keys().asSequence().associateWith { o.getInt(it) }
    }

    private fun save(ctx: Context, d: LocalDate, m: Map<String, Int>) {
        val e = p(ctx).edit()
        // 지난 날 기록은 지워요(이틀 전까지만 둠)
        for (k in p(ctx).all.keys) if (k < d.minusDays(2).toString()) e.remove(k)
        e.putString(d.toString(), JSONObject(m as Map<*, *>).toString()).apply()
    }

    fun mark(ctx: Context, it: Item, nm: Int = nowMinutes(), d: LocalDate = LocalDate.now()) = save(ctx, d, load(ctx, d) + (it.key to nm))
    fun unmark(ctx: Context, key: String, d: LocalDate = LocalDate.now()) = save(ctx, d, load(ctx, d) - key)

    /** 오늘 일정(「끝남」 반영) */
    fun items(ctx: Context, d: LocalDate = LocalDate.now()): List<Item> {
        val c = Cache.load(ctx) ?: return emptyList()
        return applyDone(itemsFor(d, c.first, c.second), load(ctx, d))
    }

    /** 끝남을 누른 뒤: 알람 다시 잡고 위젯 새로 그림 */
    fun changed(ctx: Context) {
        runCatching { Alarms.reschedule(ctx) }
        runCatching { Widgets.updateAll(ctx) }
    }
}

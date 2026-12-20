package kr.kmsysh.sihunlock

import android.content.Context
import org.json.JSONObject
import java.time.LocalDate
import java.time.LocalDateTime

/**
 * 「오냥아」 뒤의 말을 AI(Claude)가 알아듣기(sy 12/16).
 * 앱이 sihunBoard/main/voice 에 말과 오늘 시간표를 적으면 서버 함수(voiceClaude)가 같은 문서에 대답(res)을 적어요.
 * 대화는 10분 안에 이어지면 앞 이야기를 기억해요. AI는 시간표를 바꾸거나 지우지 않아요(끝남 표시는 이 폰에만).
 */
object VoiceAI {
    data class Reply(val say: String, val show: String, val act: String, val sec: Int, val item: String)

    private var sid = ""
    private var lastAt = 0L
    private const val DOW = "월화수목금토일"

    private fun line(it: Item, nm: Int?): String {
        val time = if (it.s == null) "시간 미정" else "${it.start}~" + "%02d:%02d".format(it.e!! / 60 % 24, it.e!! % 60)
        val st = when {
            it.doneAt != null -> " (끝남 표시함)"
            nm != null && it.s != null && nm >= it.s!! && nm < it.e!! -> " ← 지금"
            nm != null && it.s != null && nm >= it.e!! -> " (지남)"
            else -> ""
        }
        return "- $time ${it.title}" + (it.cat?.let { c -> " [$c]" } ?: "") + (it.note?.let { n -> " / 메모: $n" } ?: "") + st
    }

    /** AI에게 보여 줄 지금 상황(오늘·내일 시간표, 타이머) */
    fun context(ctx: Context): String {
        val now = LocalDateTime.now()
        val d = now.toLocalDate()
        val nm = nowMinutes(now.toLocalTime())
        val c = Cache.load(ctx)
        fun day(x: LocalDate, n: Int?): String {
            if (c == null) return "(시간표를 아직 못 읽음)"
            val l = applyDone(itemsFor(x, c.first, c.second), Done.load(ctx, x))
            return if (l.isEmpty()) "(일정 없음)" else l.joinToString("\n") { line(it, n) }
        }
        val t = Alarms.timer(ctx)
        val timer = if (t == null) "없음" else "${t.second} 타이머, ${((t.first - System.currentTimeMillis()) / 1000 / 60) + 1}분쯤 남음"
        val tm = d.plusDays(1)
        return "지금: ${d}(${DOW[d.dayOfWeek.value - 1]}) ${"%02d:%02d".format(now.hour, now.minute)}\n" +
            "오늘 일정:\n${day(d, nm)}\n" +
            "내일(${tm.monthValue}/${tm.dayOfMonth} ${DOW[tm.dayOfWeek.value - 1]}) 일정:\n${day(tm, null)}\n" +
            "타이머: $timer"
    }

    /** 묻고 대답 기다리기(최대 50초). 인터넷·서버 문제면 예외. 화면 밖(IO)에서 불러요. */
    fun ask(ctx: Context, auth: Auth, text: String): Reply {
        val nowMs = System.currentTimeMillis()
        if (sid.isEmpty() || nowMs - lastAt > 10 * 60_000L) sid = "v$nowMs"
        lastAt = nowMs
        val token = auth.idToken()
        val name = Firestore.create("sihunBoard/main/voice", mapOf(
            "text" to text.take(500), "sid" to sid, "ctx" to context(ctx),
            "date" to LocalDate.now().toString(), "createdAt" to nowMs, "dev" to android.os.Build.MODEL,
        ), token)
        val until = nowMs + 50_000
        while (System.currentTimeMillis() < until) {
            Thread.sleep(700)
            val res = Firestore.get(name, auth.idToken())["res"] as? String ?: continue
            lastAt = System.currentTimeMillis()
            val o = JSONObject(res)
            return Reply(o.optString("say"), o.optString("show"), o.optString("act", "none"), o.optInt("sec", 0), o.optString("item"))
        }
        throw IllegalStateException("대답이 늦어요")
    }
}

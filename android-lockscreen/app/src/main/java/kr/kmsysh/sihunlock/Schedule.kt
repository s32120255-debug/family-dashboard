package kr.kmsysh.sihunlock

import java.time.LocalDate
import java.time.LocalTime

/** Firestore 문서 하나(필드만). schedule / schedOverrides 둘 다 이 모양으로 읽어요. */
typealias Doc = Map<String, Any?>

data class Item(
    val title: String,
    val start: String?, // "HH:MM" 또는 null(시간 미정)
    val end: String?,
    val note: String?,
    val cat: String? = null,   // 일정 분류(우리집 기지 12/16): 학교·학원·수업·숙제·엄마랑 공부·생활·독서·놀이·휴식
    val color: String? = null, // 직접 고른 색(#hex)
    val doneAt: Int? = null,   // 이 폰에서 「끝남」 누른 시각(분). 있으면 그때 끝난 걸로(sy 12/16)
) {
    val s: Int? get() = start?.let { mins(it) }
    /** 웹 시간표(sihun-board timetable)와 같은 규칙: 끝이 없으면 20분, 너무 짧으면 10분. 「끝남」 누르면 그 시각 */
    val e: Int? get() = s?.let { s0 -> doneAt?.let { d -> maxOf(d, s0 + 1) } ?: if (end != null) maxOf(mins(end), s0 + 10) else s0 + 20 }
    /** 「끝남」 기록 열쇠(그날 안에서) */
    val key: String get() = "${start ?: ""}|$title"
}

/** 「끝남」 누른 일정은 그 시각에 끝난 걸로 바꿔요(done = 열쇠 → 분). */
fun applyDone(items: List<Item>, done: Map<String, Int>): List<Item> =
    if (done.isEmpty()) items else items.map { done[it.key]?.let { d -> it.copy(doneAt = d) } ?: it }

fun mins(t: String): Int {
    val p = t.split(":")
    return (p.getOrNull(0)?.trim()?.toIntOrNull() ?: 0) * 60 + (p.getOrNull(1)?.trim()?.toIntOrNull() ?: 0)
}

private val DAYS = listOf("mon", "tue", "wed", "thu", "fri", "sat", "sun")
fun dayKey(d: LocalDate): String = DAYS[d.dayOfWeek.value - 1]

private fun Doc.str(k: String): String? = (this[k] as? String)?.takeIf { it.isNotBlank() }

/**
 * 그날 일정 = 우리집 기지·시훈이 대시보드의 schedItems 와 같은 규칙.
 * 매주 일정(day 맞고 from~until 안) 중 그날만 바꾼 것(baseId)은 빼고, 그날만 일정(skip 아닌 것)을 더함.
 */
fun itemsFor(date: LocalDate, schedule: List<Doc>, overrides: List<Doc>): List<Item> {
    val ds = date.toString()
    val dk = dayKey(date)
    val ov = overrides.filter { it.str("date") == ds }
    val hidden = ov.mapNotNull { it.str("baseId") }.toSet()
    val base = schedule.filter {
        it.str("day") == dk && it["id"] !in hidden &&
            (it.str("from")?.let { f -> f <= ds } ?: true) &&
            (it.str("until")?.let { u -> ds <= u } ?: true)
    }
    val extra = ov.filter { it["skip"] != true }
    return (base + extra)
        .map { Item(it.str("title") ?: "", it.str("start"), it.str("end"), it.str("note"), it.str("cat"), it.str("color")) }
        .sortedWith(compareBy({ it.start ?: "99" }, { it.e ?: 0 }))
}

/** 지금 칸·다음 칸 */
data class NowNext(val now: Item?, val next: Item?)

fun nowNext(items: List<Item>, nm: Int): NowNext {
    val timed = items.filter { it.s != null }
    val now = timed.firstOrNull { nm >= it.s!! && nm < it.e!! }
    val next = timed.filter { it.s!! > nm }.minByOrNull { it.s!! }
    return NowNext(now, next)
}

/** 다음에 화면이 바뀌어야 하는 시각(분). 없으면 null(=자정). */
fun nextBoundary(items: List<Item>, nm: Int): Int? =
    items.flatMap { listOfNotNull(it.s, it.e) }.filter { it > nm && it < 24 * 60 }.minOrNull()

fun nowMinutes(t: LocalTime = LocalTime.now()): Int = t.hour * 60 + t.minute

/** "15:00" → "3:00" (오전/오후 없이) */
fun hm(t: String): String {
    val m = mins(t); val h = (m / 60) % 12
    return "${if (h == 0) 12 else h}:${"%02d".format(m % 60)}"
}

/** "15:00" → "오후 3:00" */
fun ampm(t: String): String = (if (mins(t) < 12 * 60) "오전 " else "오후 ") + hm(t)

/** 2분 뒤 「시작했나요?」를 묻는 분류(sy 12/16) */
val CHECK_CATS = setOf("생활", "숙제", "엄마랑 공부")

/**
 * 알람 한 번(sy 12/16): 그 시각에 시작하는 일정(starts)과 끝나는 일정(ends).
 * 시작 = 「○○ 시작 시간이에요」, 끝(끝 시각을 적은 일정만) = 「○○ 끝날 시간이에요. 고생했어요」.
 */
data class AlarmAt(val date: LocalDate, val start: String, val starts: List<Item>, val ends: List<Item> = emptyList()) {
    private fun names(l: List<Item>) = l.map { it.title }.filter { it.isNotBlank() }.ifEmpty { listOf("일정") }.joinToString(", ")
    val titles: List<String> get() = (if (starts.isNotEmpty()) starts else ends).map { it.title }
    val label: String get() = if (starts.isNotEmpty()) starts.map { it.title }.filter { it.isNotBlank() }.ifEmpty { listOf("일정") }.joinToString(" · ")
        else names(ends) + " 끝"
    val endOnly: Boolean get() = starts.isEmpty()
    val speak: String get() = listOfNotNull(
        if (ends.isNotEmpty()) "${names(ends)} 끝날 시간이에요. 고생했어요." else null,
        if (starts.isNotEmpty()) "${names(starts)} 시작 시간이에요." else null,
    ).joinToString(" ")
    /** 2분 뒤 「시작했나요?」 물을 일정 이름들 */
    val check: List<String> get() = starts.filter { it.cat in CHECK_CATS }.map { it.title }
    fun at(): java.time.LocalDateTime = date.atTime(mins(start) / 60, mins(start) % 60)
}

/** 그날 울릴 알람들(시작 시각 + 적어 둔 끝 시각, 같은 시각은 하나로 묶음) */
fun alarmsFor(date: LocalDate, schedule: List<Doc>, overrides: List<Doc>, done: Map<String, Int> = emptyMap()): List<AlarmAt> {
    val items = applyDone(itemsFor(date, schedule, overrides), done).filter { it.s != null && it.s!! < 24 * 60 }
    val hhmm = { m: Int -> "%02d:%02d".format(m / 60, m % 60) }
    val st = items.groupBy { hhmm(it.s!!) }
    // 「끝남」 누른 일정은 끝 알람 안 울림
    val en = items.filter { it.doneAt == null && it.end != null && mins(it.end) > it.s!! && mins(it.end) < 24 * 60 }.groupBy { hhmm(mins(it.end!!)) }
    return (st.keys + en.keys).distinct().sortedBy { mins(it) }
        .map { t -> AlarmAt(date, t, st[t] ?: emptyList(), en[t] ?: emptyList()) }
}

/** 지금 다음에 울릴 알람(오늘 남은 것 → 없으면 다음 7일 안에서) */
fun nextAlarm(now: java.time.LocalDateTime, schedule: List<Doc>, overrides: List<Doc>, done: (LocalDate) -> Map<String, Int> = { emptyMap() }): AlarmAt? {
    for (i in 0..7) {
        val d = now.toLocalDate().plusDays(i.toLong())
        val a = alarmsFor(d, schedule, overrides, done(d)).firstOrNull { it.at().isAfter(now) }
        if (a != null) return a
    }
    return null
}

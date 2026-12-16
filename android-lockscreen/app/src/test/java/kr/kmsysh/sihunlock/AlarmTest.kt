package kr.kmsysh.sihunlock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.time.LocalDateTime

/** 시간표 알람 계산(가짜 일정으로만) */
class AlarmTest {
    private val schedule = listOf(
        mapOf("id" to "a", "day" to "tue", "title" to "학교", "start" to "08:40", "end" to "13:30"),
        mapOf("id" to "b", "day" to "tue", "title" to "태권도", "start" to "14:00", "end" to "15:00"),
        mapOf("id" to "b2", "day" to "tue", "title" to "간식", "start" to "14:00"),
        mapOf("id" to "c", "day" to "tue", "title" to "피아노", "start" to "15:30"),
        mapOf("id" to "d", "day" to "wed", "title" to "수요일 것", "start" to "09:00"),
    )
    private val overrides = listOf(
        mapOf("id" to "o1", "date" to "2026-11-24", "baseId" to "c", "skip" to true),
        mapOf("id" to "o2", "date" to "2026-11-24", "title" to "책 읽기", "start" to "20:00"),
        mapOf("id" to "o3", "date" to "2026-11-24", "title" to "준비물 챙기기"), // 시각 없음 → 안 울림
    )

    @Test fun todayList() {
        val l = alarmsFor(java.time.LocalDate.of(2026, 11, 24), schedule, overrides)
        assertEquals(listOf("08:40", "14:00", "20:00"), l.map { it.start })
        assertEquals("간식 · 태권도", l[1].label) // 끝나는 시각이 이른 것 먼저
    }

    @Test fun next() {
        val a = nextAlarm(LocalDateTime.of(2026, 11, 24, 14, 0, 1), schedule, overrides)!!
        assertEquals("책 읽기", a.label) // 14:00 은 이미 울림, 피아노는 그날 빠짐
        val b = nextAlarm(LocalDateTime.of(2026, 11, 24, 13, 59, 59), schedule, overrides)!!
        assertEquals("14:00", b.start)
        val c = nextAlarm(LocalDateTime.of(2026, 11, 24, 21, 0), schedule, overrides)!!
        assertEquals("2026-11-25T09:00", c.at().toString()) // 다음 날로 넘어감
        assertNull(nextAlarm(LocalDateTime.of(2026, 11, 24, 21, 0), emptyList(), emptyList()))
    }
}

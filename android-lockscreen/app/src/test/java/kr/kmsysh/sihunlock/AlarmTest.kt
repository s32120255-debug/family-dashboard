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
        assertEquals(listOf("08:40", "13:30", "14:00", "15:00", "20:00"), l.map { it.start })
        assertEquals("간식 · 태권도", l[2].label) // 끝나는 시각이 이른 것 먼저
        assertEquals("학교 끝", l[1].label)
        assertEquals("학교 끝날 시간이에요. 고생했어요.", l[1].speak)
        assertEquals(true, l[1].endOnly)
        assertEquals("간식, 태권도 시작 시간이에요.", l[2].speak)
    }

    @Test fun next() {
        val a = nextAlarm(LocalDateTime.of(2026, 11, 24, 14, 0, 1), schedule, overrides)!!
        assertEquals("태권도 끝", a.label) // 14:00 은 이미 울림, 다음은 15:00 태권도 끝
        val b = nextAlarm(LocalDateTime.of(2026, 11, 24, 13, 59, 59), schedule, overrides)!!
        assertEquals("14:00", b.start)
        val c = nextAlarm(LocalDateTime.of(2026, 11, 24, 21, 0), schedule, overrides)!!
        assertEquals("2026-11-25T09:00", c.at().toString()) // 다음 날로 넘어감
        assertNull(nextAlarm(LocalDateTime.of(2026, 11, 24, 21, 0), emptyList(), emptyList()))
    }

    @Test fun startAndEndTogether() {
        val s = listOf(
            mapOf("id" to "a", "day" to "tue", "title" to "한글 숙제", "start" to "15:00", "end" to "15:30", "cat" to "숙제"),
            mapOf("id" to "b", "day" to "tue", "title" to "수학 과외", "start" to "15:30", "end" to "16:30", "cat" to "학원·수업"),
        )
        val l = alarmsFor(java.time.LocalDate.of(2026, 11, 24), s, emptyList())
        assertEquals(listOf("한글 숙제"), l[0].check)
        assertEquals("한글 숙제 끝날 시간이에요. 고생했어요. 수학 과외 시작 시간이에요.", l[1].speak)
        assertEquals(emptyList<String>(), l[1].check) // 학원·수업은 확인 안 함
    }
}

/** 「끝남」(이 폰에만): 끝난 칸은 지난 칸이 되고 끝 알람은 안 울려요 */
class DoneTest {
    private val schedule = listOf(
        mapOf("id" to "a", "day" to "tue", "title" to "농구", "start" to "15:00", "end" to "16:30"),
        mapOf("id" to "b", "day" to "tue", "title" to "숙제", "start" to "17:00", "end" to "17:40"),
    )
    private val d = java.time.LocalDate.of(2026, 11, 24)

    @Test fun earlyEnd() {
        val done = mapOf("15:00|농구" to 16 * 60)
        val l = applyDone(itemsFor(d, schedule, emptyList()), done)
        assertEquals(16 * 60, l[0].e)
        assertNull(nowNext(l, 16 * 60 + 5).now)
        assertEquals("숙제", nowNext(l, 16 * 60 + 5).next?.title)
        val a = alarmsFor(d, schedule, emptyList(), done)
        assertEquals(listOf("15:00", "17:00", "17:40"), a.map { it.start }) // 16:30 농구 끝 알람 없음
    }

    @Test fun noneDone() {
        assertEquals(listOf("15:00", "16:30", "17:00", "17:40"), alarmsFor(d, schedule, emptyList()).map { it.start })
    }
}

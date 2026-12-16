package kr.kmsysh.sihunlock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class VoiceTimerTest {
    @Test fun parse() {
        assertEquals(600, VoiceTimer.seconds("10분"))
        assertEquals(600, VoiceTimer.seconds("10분 타이머"))
        assertEquals(5400, VoiceTimer.seconds("1시간 반"))
        assertEquals(5400, VoiceTimer.seconds("1시간 30분"))
        assertEquals(30, VoiceTimer.seconds("30초"))
        assertEquals(1800, VoiceTimer.seconds("삼십 분"))
        assertEquals(900, VoiceTimer.seconds("십오분"))
        assertEquals(300, VoiceTimer.seconds("다섯 분"))
        assertEquals(7200 + 900, VoiceTimer.seconds("두 시간 십오 분"))
        assertEquals(1500, VoiceTimer.seconds("스물다섯 분 뒤에"))
        assertEquals(1800, VoiceTimer.seconds("반 시간"))
        assertEquals(90, VoiceTimer.seconds("1분 30초"))
        assertNull(VoiceTimer.seconds("안녕"))
        assertEquals("1시간 30분", VoiceTimer.label(5400))
    }
}

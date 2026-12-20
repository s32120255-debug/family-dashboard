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
        assertEquals(600, VoiceTimer.seconds("10분 타이머 맞춰줘"))
        assertEquals(600, VoiceTimer.seconds("타이머 10분"))
        assertEquals(600, VoiceTimer.seconds("십 분"))
        assertEquals(330, VoiceTimer.seconds("5분 30초 타이머 해 줘"))
        assertNull(VoiceTimer.seconds("공부 시간이야"))
        assertEquals("1시간 30분", VoiceTimer.label(5400))
    }
}

class MorningMatchTest {
    @Test fun match() {
        val l = listOf("양치", "옷 입기", "가방 챙기기")
        assertEquals("양치", Morning.match(l, "양치 끝"))
        assertEquals("옷 입기", Morning.match(l, "옷입기 다 했어"))
        assertEquals("가방 챙기기", Morning.match(l, "가방 끝"))
        assertNull(Morning.match(l, "밥 먹었어"))
    }
}

class WakeWordTest {
    @Test fun wake() {
        assertEquals("10분", WakeListener.command("오냥아 10분"))
        assertEquals("양치 끝", WakeListener.command("오냥아, 양치 끝"))
        assertEquals("", WakeListener.command("오냥아"))
        assertEquals("5분", WakeListener.command("오 냥아 5분"))
        assertEquals("10분", WakeListener.command("어냥아 10분"))
        assertNull(WakeListener.command("밥 먹자"))
    }
}

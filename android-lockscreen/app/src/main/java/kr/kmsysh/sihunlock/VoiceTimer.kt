package kr.kmsysh.sihunlock

/**
 * 말로 한 타이머 시간 읽기(sy 12/16): "10분", "1시간 반", "삼십 초", "다섯 시간", "두 시간 십오 분" → 초.
 * 못 알아들으면 null.
 */
object VoiceTimer {
    private val SINO = mapOf('일' to 1, '이' to 2, '삼' to 3, '사' to 4, '오' to 5, '육' to 6, '륙' to 6, '칠' to 7, '팔' to 8, '구' to 9)
    private val NATIVE_ONES = listOf("하나" to 1, "한" to 1, "둘" to 2, "두" to 2, "셋" to 3, "세" to 3, "석" to 3, "넷" to 4, "네" to 4,
        "다섯" to 5, "여섯" to 6, "일곱" to 7, "여덟" to 8, "아홉" to 9)
    private val NATIVE_TENS = listOf("열" to 10, "스물" to 20, "스무" to 20, "서른" to 30, "마흔" to 40, "쉰" to 50)

    /** 숫자 한 덩어리(아라비아·한자어·고유어) → 정수 */
    fun num(w: String): Int? {
        val t = w.trim()
        if (t.isEmpty()) return null
        t.toIntOrNull()?.let { return it }
        sino(t)?.let { return it }
        return native(t)
    }

    private fun sino(t: String): Int? {
        if (t.any { it != '십' && it != '백' && it !in SINO }) return null
        var total = 0; var cur = 0
        for (c in t) when (c) {
            '백' -> { total += (if (cur == 0) 1 else cur) * 100; cur = 0 }
            '십' -> { total += (if (cur == 0) 1 else cur) * 10; cur = 0 }
            else -> cur = SINO[c]!!
        }
        return total + cur
    }

    private fun native(t: String): Int? {
        var rest = t; var v = 0
        for ((k, n) in NATIVE_TENS) if (rest.startsWith(k)) { v += n; rest = rest.removePrefix(k); break }
        if (rest.isNotEmpty()) {
            val one = NATIVE_ONES.firstOrNull { rest == it.first } ?: return null
            v += one.second
        }
        return v.takeIf { it > 0 }
    }

    private val UNIT = Regex("([0-9]+|[일이삼사오육륙칠팔구십백]+|[가-힣]+?)\\s*(시간|분|초)(\\s*반)?")

    fun seconds(said: String): Int? {
        val s = said.replace(",", " ").replace("후", " ").replace("뒤", " ").replace("타이머", " ")
        var total = 0; var hit = false
        for (m in UNIT.findAll(s)) {
            val n = num(m.groupValues[1]) ?: continue
            val unit = m.groupValues[2]
            val half = m.groupValues[3].isNotBlank()
            total += when (unit) {
                "시간" -> n * 3600 + (if (half) 1800 else 0)
                "분" -> n * 60 + (if (half) 30 else 0)
                else -> n
            }
            hit = true
        }
        if (!hit && Regex("^\\s*반\\s*시간").containsMatchIn(s)) return 1800
        return if (hit && total in 1..(24 * 3600)) total else null
    }

    fun label(sec: Int): String {
        val h = sec / 3600; val m = sec % 3600 / 60; val s = sec % 60
        return listOfNotNull(if (h > 0) "${h}시간" else null, if (m > 0) "${m}분" else null, if (s > 0) "${s}초" else null).joinToString(" ")
    }
}

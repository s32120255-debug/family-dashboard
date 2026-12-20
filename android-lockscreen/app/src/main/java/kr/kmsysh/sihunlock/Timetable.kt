package kr.kmsysh.sihunlock

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.text.TextPaint
import android.text.TextUtils
import android.view.View
import java.time.LocalDate

/**
 * 앱 첫 화면의 시간표(흑백 이북에서도 잘 보이게): 흰 바탕, 검은 굵은 글씨.
 * 일정 칸은 시간 순서대로, 길수록 높게(분 비례, 너무 얇으면 최소 높이). 지금 칸 = 검은 칸에 흰 글씨, 지난 칸 = 회색.
 * 빈 시간은 얇은 「휴식 N분」 줄.
 */
object TimetableDraw {
    private const val DOW = "월화수목금토일"
    private val GRAY = Color.parseColor("#9a9a9a")
    private val MID = Color.parseColor("#555555")

    /** 분류 색(우리집 기지·시훈이 대시보드와 같은 표) */
    private val CAT = mapOf("학교" to "#9fd8ff", "학원·수업" to "#e0c4ff", "숙제" to "#ffb0a0", "엄마랑 공부" to "#ffd0f0",
        "생활" to "#ffd8a8", "독서" to "#ffe066", "놀이·휴식" to "#b8f0b0")
    private val AUTO = listOf("#ffe066", "#9fd8ff", "#ffb0a0", "#b8f0b0", "#e0c4ff", "#ffd0f0", "#c9e4ff", "#ffd8a8")
    private val HEX = Regex("^#[0-9a-fA-F]{6}$")
    fun colorOf(it: Item, idx: Int): Int = Color.parseColor(
        CAT[it.cat] ?: it.color?.takeIf { c -> HEX.matches(c) } ?: AUTO[idx % AUTO.size])

    /** 그림을 그리고 (전체 높이, 지금 칸 위쪽 y)를 돌려줘요. cv=null이면 높이만 셈. color=분류 색으로 칠하기(폰·위젯) */
    fun draw(cv: Canvas?, w: Int, date: LocalDate, items0: List<Item>, nm: Int?, color: Boolean = true, hidePast: Boolean = false): Pair<Float, Float> {
        // hidePast: 지난 일정은 빼고 지금·다음부터(앱 화면, sy 12/16)
        val items = if (hidePast && nm != null) items0.filter { it.s == null || it.e!! > nm } else items0
        val u = w / 1080f
        val bold = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        fun tp(size: Float, color: Int, b: Boolean = true) = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            typeface = if (b) bold else Typeface.DEFAULT; textSize = size * u; this.color = color
        }
        val fill = Paint(Paint.ANTI_ALIAS_FLAG)
        val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
        val L = 40 * u; val R = w - 40 * u
        fun text(s: String, p: TextPaint, x: Float, y: Float, maxW: Float) {
            cv?.drawText(TextUtils.ellipsize(s, p, maxW, TextUtils.TruncateAt.END).toString(), x, y, p)
        }
        cv?.drawColor(Color.WHITE)
        var y = 30 * u

        // 머리: 날짜
        text("${date.monthValue}월 ${date.dayOfMonth}일 ${DOW[date.dayOfWeek.value - 1]}요일", tp(64f, Color.BLACK), L, y + 64 * u, R - L)
        y += 100 * u

        val timed = items.filter { it.s != null }
        val untimed = items.filter { it.s == null }
        if (untimed.isNotEmpty()) {
            text("시간 미정: " + untimed.joinToString(", ") { it.title }, tp(40f, MID, false), L, y + 40 * u, R - L)
            y += 64 * u
        }
        if (timed.isEmpty()) {
            text(if (items0.any { it.s != null }) "오늘 일정이 다 끝났어요" else "오늘 일정이 없어요", tp(60f, MID), L, y + 90 * u, R - L)
            return y + 160 * u to 0f
        }
        y += 10 * u

        val K = 2.6f * u        // 1분 높이
        val minH = 140 * u      // 칸 최소 높이
        val maxH = 300 * u      // 긴 일정(학교 등)은 이 높이까지만
        val timeW = 300 * u     // 왼쪽 시각 칸
        var nowY = -1f
        var prevEnd: Int? = null
        for ((idx, it) in timed.withIndex()) {
            val s = it.s!!; val e = it.e!!
            // 빈 시간
            if (prevEnd != null && s - prevEnd >= 5) {
                val gh = ((s - prevEnd) * K).coerceIn(56 * u, 110 * u)
                val gp = tp(36f, GRAY, false)
                val label = "휴식 ${dur(s - prevEnd)}"
                cv?.drawText(label, L + timeW, y + gh / 2 + 13 * u, gp)
                if (nm != null && nm >= prevEnd && nm < s && nowY < 0) nowY = y
                y += gh
            }
            val h = ((e - s) * K).coerceIn(minH, maxH)
            val isNow = nm != null && nm >= s && nm < e
            val past = nm != null && nm >= e
            if (isNow && nowY < 0) nowY = y
            val r = RectF(L, y + 6 * u, R, y + h - 6 * u)
            if (color) {
                fill.color = colorOf(it, idx); fill.alpha = if (past) 0x66 else 0xff
                cv?.drawRoundRect(r, 22 * u, 22 * u, fill); fill.alpha = 0xff
                stroke.color = if (past) Color.parseColor("#bbbbbb") else Color.BLACK
                stroke.strokeWidth = (if (isNow) 10f else if (past) 2f else 3f) * u
                cv?.drawRoundRect(r, 22 * u, 22 * u, stroke)
            } else if (isNow) {
                fill.color = Color.BLACK; cv?.drawRoundRect(r, 22 * u, 22 * u, fill)
            } else {
                stroke.color = if (past) Color.parseColor("#c8c8c8") else Color.BLACK
                stroke.strokeWidth = (if (past) 3f else 5f) * u
                cv?.drawRoundRect(r, 22 * u, 22 * u, stroke)
            }
            val inv = isNow && !color // 흑백일 때만 지금 칸을 검게 뒤집음
            val fg = if (inv) Color.WHITE else if (past) GRAY else Color.BLACK
            val cy = r.centerY()
            cv?.drawText(hm(it.start!!), L + 30 * u, cy - 4 * u, tp(50f, fg))
            cv?.drawText("~ " + hm("%02d:%02d".format(e / 60 % 24, e % 60)), L + 30 * u, cy + 48 * u, tp(38f, if (inv) Color.WHITE else if (past) GRAY else MID, false))
            val title = if (isNow) "지금 · ${it.title}" else it.title
            text(title, tp(62f, fg), L + timeW, cy + 22 * u, R - L - timeW - 30 * u)
            y += h
            prevEnd = maxOf(prevEnd ?: 0, e)
        }
        return y + 30 * u to nowY.coerceAtLeast(0f)
    }

    private fun dur(m: Int) = if (m >= 60) "${m / 60}시간" + (if (m % 60 > 0) " ${m % 60}분" else "") else "${m}분"
}

/** 앱 화면에 붙이는 시간표 뷰 */
class TimetableView(ctx: Context) : View(ctx) {
    var date: LocalDate = LocalDate.now()
    var items: List<Item> = emptyList()
    var nm: Int? = null
    var color = true
    var hidePast = false
    var nowY = 0f; private set

    fun set(d: LocalDate, l: List<Item>, n: Int?) { date = d; items = l; nm = n; requestLayout(); invalidate() }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val (h, ny) = TimetableDraw.draw(null, w, date, items, nm, color, hidePast)
        nowY = ny
        setMeasuredDimension(w, h.toInt())
    }

    override fun onDraw(canvas: Canvas) { TimetableDraw.draw(canvas, width, date, items, nm, color, hidePast) }
}

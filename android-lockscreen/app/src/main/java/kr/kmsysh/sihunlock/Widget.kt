package kr.kmsysh.sihunlock

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.os.Bundle
import android.widget.RemoteViews
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import java.time.LocalDate

/**
 * 홈 화면 시간표 위젯(공폰용, sy 12/16): 분류 색 칸, 지금 칸 굵은 테두리.
 * 위젯 크기에 맞춰 그림을 그리고, 지금 칸이 위쪽에 오게 잘라서 보여요. 누르면 앱이 열려요.
 * 새로 그리는 때: 시간표를 읽을 때(15분마다)·일정 시작/끝 시각·위젯 크기 바꿀 때.
 */
class TimetableWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        for (id in ids) Widgets.draw(ctx, mgr, id)
        Widgets.kick(ctx)
    }

    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, newOptions: Bundle) =
        Widgets.draw(ctx, mgr, id)

    override fun onEnabled(ctx: Context) { Widgets.kick(ctx) }
}

object Widgets {
    fun ids(ctx: Context): IntArray =
        AppWidgetManager.getInstance(ctx).getAppWidgetIds(ComponentName(ctx, TimetableWidget::class.java))

    fun any(ctx: Context) = ids(ctx).isNotEmpty()

    /** 모든 위젯 다시 그리기(저장해 둔 시간표로) */
    fun updateAll(ctx: Context) {
        val mgr = AppWidgetManager.getInstance(ctx)
        for (id in ids(ctx)) runCatching { draw(ctx, mgr, id) }
    }

    /** 시간표를 새로 읽어 오게 하고, 주기 작업도 켜 둬요. */
    fun kick(ctx: Context) {
        if (!Auth(ctx).signedIn) return
        Updater.startPeriodic(ctx)
        WorkManager.getInstance(ctx).enqueue(OneTimeWorkRequestBuilder<LockWorker>().build())
    }

    fun draw(ctx: Context, mgr: AppWidgetManager, id: Int) {
        val dm = ctx.resources.displayMetrics
        val o = mgr.getAppWidgetOptions(id)
        val portrait = dm.heightPixels >= dm.widthPixels
        val wDp = (if (portrait) o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) else o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH)).takeIf { it > 0 } ?: 320
        val hDp = (if (portrait) o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT) else o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)).takeIf { it > 0 } ?: 400
        val w = (wDp * dm.density).toInt().coerceIn(200, 1440)
        val h = (hDp * dm.density).toInt().coerceIn(200, 2400)
        val bmp = render(ctx, w, h)
        val rv = RemoteViews(ctx.packageName, R.layout.widget)
        rv.setImageViewBitmap(R.id.widgetImage, bmp)
        val open = PendingIntent.getActivity(ctx, 0, Intent(ctx, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        rv.setOnClickPendingIntent(R.id.widgetImage, open)
        mgr.updateAppWidget(id, rv)
    }

    /** w×h 그림: 맨 위 날짜, 그 아래 지금 칸부터(앞 칸 조금 보이게) 들어가는 만큼 */
    fun render(ctx: Context, w: Int, h: Int, date: LocalDate = LocalDate.now(), nmIn: Int? = null, itemsIn: List<Item>? = null): Bitmap {
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val cv = Canvas(out)
        cv.drawColor(Color.WHITE)
        val items = itemsIn ?: Cache.load(ctx)?.let { applyDone(itemsFor(date, it.first, it.second), Done.load(ctx, date)) }
        if (items == null) {
            val p = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { textSize = w / 16f; color = Color.DKGRAY }
            cv.drawText("앱을 열어 로그인해 주세요", w * 0.06f, h * 0.2f, p)
            return out
        }
        val nm = nmIn ?: nowMinutes()
        // 위젯은 글씨가 작아 보이지 않게 실제보다 좁은 폭으로 그려서 키워요
        val dw = (w * 0.82f).toInt().coerceAtLeast(200)
        val (full, nowY) = TimetableDraw.draw(null, dw, date, items, nm, true)
        val big = Bitmap.createBitmap(dw, full.toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888)
        TimetableDraw.draw(Canvas(big), dw, date, items, nm, true)
        val scale = w.toFloat() / dw
        val head = (dw / 1080f) * 130f              // 날짜 줄 높이
        val viewH = h / scale
        // 날짜 줄은 늘 맨 위, 그 아래는 지금 칸 조금 위부터
        val start = if (nowY <= head + viewH * 0.15f) head else (nowY - viewH * 0.08f).coerceAtMost((full - (viewH - head)).coerceAtLeast(head))
        val m = android.graphics.Matrix()
        m.setScale(scale, scale)
        cv.save(); cv.clipRect(0f, 0f, w.toFloat(), head * scale); cv.drawBitmap(big, m, null); cv.restore()
        m.postTranslate(0f, (head - start) * scale)
        cv.save(); cv.clipRect(0f, head * scale, w.toFloat(), h.toFloat()); cv.drawBitmap(big, m, null); cv.restore()
        big.recycle()
        return out
    }
}

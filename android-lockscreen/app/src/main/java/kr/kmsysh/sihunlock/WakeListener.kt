package kr.kmsysh.sihunlock

import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import java.util.Locale

/**
 * 「오냥아」 부르면 듣기(sy 12/16): 앱이 화면에 켜져 있는 동안 계속 듣다가 부르는 말이 들리면 뒤의 말을 명령으로.
 * 「오냥아」만 하면 "응?" 하고 다음 말을 기다려요. 대답은 목소리로.
 * 듣기를 다시 시작할 때 나는 "띵" 소리를 막으려고, 듣는 동안 음악·알림 소리만 잠깐 꺼요(알람 소리는 그대로).
 */
class WakeListener(private val ctx: Context, private val onCommand: (String) -> String?) {
    private val h = Handler(Looper.getMainLooper())
    private var sr: SpeechRecognizer? = null
    private var tts: TextToSpeech? = null
    private var running = false
    private var awaitUntil = 0L      // 「오냥아」만 듣고 다음 말 기다리는 끝 시각
    private var muted = false
    var onHeard: ((String) -> Unit)? = null
    /** 화면 아래 작은 상태 글자(듣는 중/오류) */
    var onStatus: ((String) -> Unit)? = null
    private var errs = 0
    // 화면 진단 글씨: 마이크 소리 크기, 마지막으로 들린 말, 오류 번호
    private var ready = false
    private var peak = -2f
    private var heard = ""
    private var lastErr = 0
    private var errN = 0
    private fun show() {
        if (speaking) return
        val bars = when { peak > 8 -> "▮▮▮"; peak > 4 -> "▮▮"; peak > 1 -> "▮"; else -> "·" }
        onStatus?.invoke("「오냥아」 듣는 중 · 마이크 $bars" + (if (heard.isNotEmpty()) " · 들린 말: $heard" else "") +
            (if (errN > 0) " · 오류${lastErr}×$errN" else "") + (if (svc != null) "" else " · 기본 인식기"))
    }
    private var svc: android.content.ComponentName? = null

    /** 삼성 기본 음성인식은 계속 듣기를 거부하는 일이 많아서, 구글 음성인식이 있으면 그걸 직접 써요. */
    private fun service(): android.content.ComponentName? {
        val l = runCatching { ctx.packageManager.queryIntentServices(Intent(android.speech.RecognitionService.SERVICE_INTERFACE), 0) }.getOrNull() ?: return null
        for (pkg in listOf("com.google.android.googlequicksearchbox", "com.google.android.tts", "com.google.android.as")) {
            val r = l.firstOrNull { it.serviceInfo.packageName == pkg } ?: continue
            return android.content.ComponentName(r.serviceInfo.packageName, r.serviceInfo.name)
        }
        return null
    }

    fun start() {
        if (running) return
        if (!SpeechRecognizer.isRecognitionAvailable(ctx) && service() == null) { onStatus?.invoke("이 폰엔 음성 인식이 없어요(「Google」 앱 필요)"); return }
        running = true
        if (tts == null) tts = TextToSpeech(ctx) { st -> if (st == TextToSpeech.SUCCESS) tts?.apply {
            language = Locale.KOREAN
            setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            setOnUtteranceProgressListener(object : android.speech.tts.UtteranceProgressListener() {
                override fun onStart(id: String?) {}
                override fun onError(id: String?) { h.post { doneSpeaking() } }
                override fun onDone(id: String?) { h.post { doneSpeaking() } }
            })
        } }
        mute(true)
        listen()
    }

    fun stop() {
        running = false
        h.removeCallbacksAndMessages(null)
        sr?.runCatching { cancel(); destroy() }; sr = null
        mute(false)
    }

    fun shutdown() { stop(); tts?.shutdown(); tts = null }

    private fun mute(on: Boolean) {
        if (on == muted) return
        val am = ctx.getSystemService(AudioManager::class.java)
        val dir = if (on) AudioManager.ADJUST_MUTE else AudioManager.ADJUST_UNMUTE
        for (s in listOf(AudioManager.STREAM_MUSIC, AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_SYSTEM))
            runCatching { am.adjustStreamVolume(s, dir, 0) }
        muted = on
    }

    private fun listen() {
        if (!running || speaking) return
        if (sr == null) {
            val c = service(); svc = c
            sr = (if (c != null) SpeechRecognizer.createSpeechRecognizer(ctx, c) else SpeechRecognizer.createSpeechRecognizer(ctx)).apply { setRecognitionListener(listener) }
        }
        val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ko-KR")
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, ctx.packageName)
        runCatching { sr?.startListening(i) }.onFailure { again(2000) }
    }

    private fun again(ms: Long) { h.removeCallbacksAndMessages(null); h.postDelayed({ listen() }, ms) }

    /** 말하는 동안은 듣기를 멈춰요(제 목소리를 듣지 않게). 다 말하면 follow 초 동안은 「오냥아」 없이 다음 말을 들어요. */
    private var speaking = false
    private var followMs = 0L
    fun say(text: String, follow: Long = 0L) {
        val t = tts ?: return
        speaking = true; followMs = follow
        h.removeCallbacksAndMessages(null)
        sr?.runCatching { cancel() }
        t.speak(text, TextToSpeech.QUEUE_FLUSH, null, "w")
    }
    private fun doneSpeaking() {
        if (!speaking) return
        speaking = false
        if (followMs > 0) { awaitUntil = System.currentTimeMillis() + followMs; onStatus?.invoke("듣는 중 (「오냥아」 없이 말해도 돼요)") }
        again(300)
    }
    /** AI가 생각하는 동안 표시 */
    fun thinking() { awaitUntil = 0 }

    private fun handle(results: List<String>) {
        val waiting = System.currentTimeMillis() < awaitUntil
        for (r in results) {
            val cmd = command(r) ?: if (waiting) r.trim() else null
            if (cmd == null) continue
            onHeard?.invoke(r)
            if (cmd.isBlank()) { say("응?", 8000); return }
            awaitUntil = 0
            val ans = onCommand(cmd)
            if (ans == null) say("다시 말해 줘", 8000)
            else if (ans.isNotEmpty()) say(ans)
            // "" = AI가 생각하는 중(대답은 나중에 say로)
            return
        }
    }

    private val listener = object : RecognitionListener {
        override fun onReadyForSpeech(params: Bundle?) { errs = 0; ready = true; show() }
        override fun onBeginningOfSpeech() {}
        override fun onRmsChanged(rmsdB: Float) { if (rmsdB > peak) { peak = rmsdB; show() } }
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onEndOfSpeech() {}
        override fun onPartialResults(partialResults: Bundle?) {
            partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.takeIf { it.isNotBlank() }?.let { heard = it; show() }
        }
        override fun onEvent(eventType: Int, params: Bundle?) {}
        override fun onError(error: Int) {
            lastErr = error; errN++; show()
            // 말이 없어서 끝난 것(6·7)은 정상. 그 밖의 오류가 계속되면 화면에 알려요.
            if (error != SpeechRecognizer.ERROR_NO_MATCH && error != SpeechRecognizer.ERROR_SPEECH_TIMEOUT && ++errs >= (if (error == SpeechRecognizer.ERROR_CLIENT || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) 3 else 1))
                onStatus?.invoke("「오냥아」 듣기 오류($error) — 다시 해 보는 중")
            // 말이 없거나(타임아웃) 바쁘면 잠깐 쉬고 다시
            if (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || error == SpeechRecognizer.ERROR_CLIENT) {
                sr?.runCatching { destroy() }; sr = null; again(1500)
            } else if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                stop()
            } else again(300)
        }
        override fun onResults(results: Bundle?) {
            val l = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) ?: emptyList()
            l.firstOrNull()?.takeIf { it.isNotBlank() }?.let { heard = it }
            peak = -2f; show()
            handle(l)
            if (!speaking) again(600)
        }
    }

    companion object {
        private val WAKE = Regex("((오|어|5)\\s*냥\\s*(아|이|야)?|오\\s*냐\\s*(아|야)?|냥\\s*아)")

        /** 부르는 말이 있으면 그 뒤 말(없으면 ""), 부르는 말이 없으면 null */
        fun command(said: String): String? {
            val m = WAKE.find(said) ?: return null
            return said.substring(m.range.last + 1).trim().trimStart(',', '.', '!', '?', ' ')
        }
    }
}

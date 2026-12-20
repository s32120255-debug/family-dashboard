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
    private var level = 0
    private fun show() {
        if (speaking) return
        val bars = listOf("○○○", "●○○", "●●○", "●●●")[level]
        onStatus?.invoke("🎤 $bars 「오냥아」 듣는 중" + (if (heard.isNotEmpty()) " · 들린 말: $heard" else "") +
            (if (errN > 0) " · 오류${lastErr}×$errN" else "") + " · ${engineName()}")
    }
    private var svc: android.content.ComponentName? = null

    /**
     * 쓸 수 있는 음성인식기들(구글 것 먼저, 마지막은 폰 기본).
     * 한 인식기가 소리는 듣는데 글자를 못 내거나 오류가 계속되면 다음 것으로 바꿔요.
     */
    private val engines: List<android.content.ComponentName?> by lazy {
        val l = runCatching { ctx.packageManager.queryIntentServices(Intent(android.speech.RecognitionService.SERVICE_INTERFACE), 0) }.getOrNull() ?: emptyList()
        val order = listOf("com.google.android.googlequicksearchbox", "com.google.android.tts", "com.google.android.as")
        val g = order.mapNotNull { pkg -> l.firstOrNull { it.serviceInfo.packageName == pkg }?.let { android.content.ComponentName(it.serviceInfo.packageName, it.serviceInfo.name) } }
        val others = l.filter { it.serviceInfo.packageName !in order }.map { android.content.ComponentName(it.serviceInfo.packageName, it.serviceInfo.name) }
        g + others + listOf<android.content.ComponentName?>(null)
    }
    private var eng = 0
    private var bad = 0
    private fun service(): android.content.ComponentName? = engines.getOrNull(eng)
    private fun engineName(): String = when (svc?.packageName) {
        null -> "기본 인식기"; "com.google.android.googlequicksearchbox" -> "구글 앱"; "com.google.android.tts" -> "구글 음성"
        "com.google.android.as" -> "구글 기기 인식"; else -> svc!!.packageName.substringAfterLast('.')
    } + " ${eng + 1}/${engines.size}"
    private fun nextEngine() {
        bad = 0
        if (engines.size < 2) return
        eng = (eng + 1) % engines.size
        sr?.runCatching { destroy() }; sr = null
    }

    fun start() {
        if (running) return
        if (!SpeechRecognizer.isRecognitionAvailable(ctx) && engines.all { it == null }) { onStatus?.invoke("이 폰엔 음성 인식이 없어요(「Google」 앱 필요)"); return }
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
        override fun onRmsChanged(rmsdB: Float) {
            if (rmsdB > peak) peak = rmsdB
            val lv = when { rmsdB > 8 -> 3; rmsdB > 4 -> 2; rmsdB > 1 -> 1; else -> 0 }
            if (lv != level) { level = lv; show() }
        }
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onEndOfSpeech() {}
        override fun onPartialResults(partialResults: Bundle?) {
            partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.takeIf { it.isNotBlank() }?.let { heard = it; show() }
        }
        override fun onEvent(eventType: Int, params: Bundle?) {}
        override fun onError(error: Int) {
            lastErr = error; errN++; level = 0; show()
            // 소리는 컸는데 글자가 없거나(7), 말 없음(6) 말고 다른 오류가 3번 이어지면 다른 인식기로
            val loudNoText = error == SpeechRecognizer.ERROR_NO_MATCH && peak > 4
            peak = -2f
            if (loudNoText || (error != SpeechRecognizer.ERROR_NO_MATCH && error != SpeechRecognizer.ERROR_SPEECH_TIMEOUT && error != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS)) {
                if (++bad >= 3) { nextEngine(); again(800); return }
            }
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
            l.firstOrNull()?.takeIf { it.isNotBlank() }?.let { heard = it; bad = 0 }
            peak = -2f; level = 0; show()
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

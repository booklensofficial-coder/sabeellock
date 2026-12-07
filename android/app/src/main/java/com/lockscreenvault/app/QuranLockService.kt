package com.lockscreenvault.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.app.WallpaperManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.os.Build
import android.os.IBinder
import android.os.SystemClock
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import android.util.DisplayMetrics
import android.util.Log
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.io.File
import java.security.SecureRandom
import java.util.Random
import java.util.concurrent.Executors

class QuranLockService : Service() {

    private data class QuranVerse(
        val id: Int,
        val arabic: String,
        val transliteration: String,
        val translation: String,
        val reference: String
    )

    private data class QuranStyleConfig(
        val positionId: String,
        val verticalOffset: Int,
        val alignment: String,
        val fontId: String,
        val textColor: String,
        val fontSize: Int,
        val showScrim: Boolean,
        val textShadow: Boolean
    )

    private val executor = Executors.newSingleThreadExecutor()
    private var receiverRegistered = false
    private var lastScreenOffUpdateElapsedMs = 0L

    private val screenOffReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != Intent.ACTION_SCREEN_OFF) return

            val now = SystemClock.elapsedRealtime()
            if (now - lastScreenOffUpdateElapsedMs < MIN_UPDATE_INTERVAL_MS) {
                return
            }
            lastScreenOffUpdateElapsedMs = now

            executor.execute {
                try {
                    val savedTarget = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                        .getString(KEY_WALLPAPER_TARGET, "lock") ?: "lock"
                    applyVerseWallpaper(
                        applicationContext,
                        advanceIndex = true,
                        target = savedTarget
                    )
                } catch (ex: Exception) {
                    Log.e(TAG, "Failed to update Quran lock wallpaper on screen off", ex)
                }
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createSilentNotificationChannel()
        startForegroundWithNotification()

        val filter = IntentFilter(Intent.ACTION_SCREEN_OFF)
        ContextCompat.registerReceiver(
            this,
            screenOffReceiver,
            filter,
            ContextCompat.RECEIVER_NOT_EXPORTED
        )
        receiverRegistered = true
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_SERVICE_ENABLED, true)
            .apply()
        return START_STICKY
    }

    override fun onDestroy() {
        if (receiverRegistered) {
            try {
                unregisterReceiver(screenOffReceiver)
            } catch (_: IllegalArgumentException) {
            }
            receiverRegistered = false
        }
        executor.shutdown()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun createSilentNotificationChannel() {
        val manager = getSystemService(NotificationManager::class.java) ?: return
        manager.deleteNotificationChannel(LEGACY_CHANNEL_ID)
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Background Lock Sync",
            NotificationManager.IMPORTANCE_MIN
        ).apply {
            description = "Silent low-power lock screen sync"
            lockscreenVisibility = Notification.VISIBILITY_SECRET
            setShowBadge(false)
            enableLights(false)
            enableVibration(false)
            setSound(null, null)
        }
        manager.createNotificationChannel(channel)
    }

    private fun startForegroundWithNotification() {
        val launchIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("SabeelLock")
            .setContentText("Background sync ready")
            .setSmallIcon(applicationInfo.icon)
            .setOngoing(true)
            .setSilent(true)
            .setShowWhen(false)
            .setVisibility(NotificationCompat.VISIBILITY_SECRET)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_DEFERRED)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setContentIntent(pendingIntent)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    companion object {
        private const val TAG = "QuranLockService"
        private const val MIN_UPDATE_INTERVAL_MS = 4_000L
        const val PREFS_NAME = "quran_lock_prefs"
        const val KEY_SERVICE_ENABLED = "service_enabled"
        const val KEY_LAST_VERSE_INDEX = "last_verse_index"
        const val KEY_SHUFFLE_SEED = "shuffle_seed"
        const val KEY_SHUFFLE_CURSOR = "shuffle_cursor"
        const val KEY_WALLPAPER_TARGET = "wallpaper_target"
        const val KEY_STYLE_POSITION = "style_position"
        const val KEY_STYLE_OFFSET = "style_offset"
        const val KEY_STYLE_ALIGNMENT = "style_alignment"
        const val KEY_STYLE_FONT = "style_font"
        const val KEY_STYLE_COLOR = "style_color"
        const val KEY_STYLE_FONT_SIZE = "style_font_size"
        const val KEY_STYLE_SHOW_SCRIM = "style_show_scrim"
        const val KEY_STYLE_TEXT_SHADOW = "style_text_shadow"
        const val BASE_BG_FILENAME = "quran_base_background.jpg"
        private const val VERSES_ASSET_PATH = "public/data/full_quran.json"
        private const val ARABIC_FONT_ASSET_PATH = "public/fonts/Amiri-Regular.ttf"
        private const val LEGACY_CHANNEL_ID = "quran_lock_service_channel"
        private const val CHANNEL_ID = "quran_lock_silent_v2"
        private const val NOTIFICATION_ID = 4101

        @Volatile
        private var cachedVerses: List<QuranVerse>? = null

        @Volatile
        private var cachedArabicTypeface: Typeface? = null

        @Volatile
        private var cachedShuffleSeed: Long = 0L

        @Volatile
        private var cachedShuffleSize: Int = 0

        @Volatile
        private var cachedShuffleOrder: IntArray? = null

        private val secureRandom = SecureRandom()
        private val deckLock = Any()

        private fun getShuffledOrder(seed: Long, size: Int): IntArray {
            val existing = cachedShuffleOrder
            if (existing != null && cachedShuffleSeed == seed && cachedShuffleSize == size) {
                return existing
            }
            val order = IntArray(size) { it }
            val rng = Random(seed)
            for (i in size - 1 downTo 1) {
                val j = rng.nextInt(i + 1)
                val tmp = order[i]
                order[i] = order[j]
                order[j] = tmp
            }
            cachedShuffleSeed = seed
            cachedShuffleSize = size
            cachedShuffleOrder = order
            return order
        }

        private fun selectVerseFromCycle(
            context: Context,
            totalVerses: Int,
            advanceIndex: Boolean
        ): Pair<Int, Int> {
            synchronized(deckLock) {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                var seed = prefs.getLong(KEY_SHUFFLE_SEED, 0L)
                var cursor = prefs.getInt(KEY_SHUFFLE_CURSOR, -1)

                if (seed == 0L || cursor < 0) {
                    seed = secureRandom.nextLong().let { if (it == 0L) 1L else it }
                    cursor = 0
                    prefs.edit()
                        .putLong(KEY_SHUFFLE_SEED, seed)
                        .putInt(KEY_SHUFFLE_CURSOR, cursor)
                        .apply()
                } else if (advanceIndex) {
                    cursor += 1
                    if (cursor >= totalVerses) {
                        // Entire 6,236-ayah Quran completed once; start a fresh random cycle
                        seed = secureRandom.nextLong().let { if (it == 0L) 1L else it }
                        cursor = 0
                    }
                    prefs.edit()
                        .putLong(KEY_SHUFFLE_SEED, seed)
                        .putInt(KEY_SHUFFLE_CURSOR, cursor)
                        .apply()
                } else {
                    cursor = cursor.coerceIn(0, totalVerses - 1)
                }

                val order = getShuffledOrder(seed, totalVerses)
                val verseIndex = order[cursor]
                prefs.edit().putInt(KEY_LAST_VERSE_INDEX, verseIndex).apply()
                return cursor to verseIndex
            }
        }

        fun applyVerseWallpaper(
            context: Context,
            advanceIndex: Boolean,
            target: String = "lock"
        ) {
            val appContext = context.applicationContext
            var baseBitmap: Bitmap? = null
            var outputBitmap: Bitmap? = null

            try {
                val verses = loadVersesFromAssets(appContext)
                if (verses.isEmpty()) return

                val (_, targetIndex) = selectVerseFromCycle(
                    appContext,
                    verses.size,
                    advanceIndex
                )

                val verse = verses[targetIndex]
                val (screenW, screenH) = getScreenResolution(appContext)

                outputBitmap = Bitmap.createBitmap(screenW, screenH, Bitmap.Config.RGB_565)
                val canvas = Canvas(outputBitmap)

                baseBitmap = loadSavedBaseBitmap(appContext, screenW, screenH)
                if (baseBitmap != null) {
                    drawCenterCroppedBitmap(canvas, baseBitmap, screenW, screenH)
                } else {
                    drawDefaultBackground(canvas, screenW, screenH)
                }

                drawQuranOverlay(appContext, canvas, verse, screenW, screenH)

                val wallpaperManager = WallpaperManager.getInstance(appContext)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    val flags = if (target == "both") {
                        WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK
                    } else {
                        WallpaperManager.FLAG_LOCK
                    }
                    wallpaperManager.setBitmap(outputBitmap, null, true, flags)
                } else {
                    wallpaperManager.setBitmap(outputBitmap)
                }
            } finally {
                baseBitmap?.recycle()
                outputBitmap?.recycle()
            }
        }

        fun getCurrentVerseProgress(context: Context): Triple<Int, Int, String> {
            return try {
                val appContext = context.applicationContext
                val verses = loadVersesFromAssets(appContext)
                if (verses.isEmpty()) return Triple(0, 0, "")
                val (cursor, verseIdx) = selectVerseFromCycle(
                    appContext,
                    verses.size,
                    advanceIndex = false
                )
                Triple(cursor + 1, verses.size, verses[verseIdx].reference)
            } catch (_: Exception) {
                Triple(0, 0, "")
            }
        }

        private fun loadVersesFromAssets(context: Context): List<QuranVerse> {
            cachedVerses?.let { return it }
            val jsonText = context.assets.open(VERSES_ASSET_PATH).bufferedReader(Charsets.UTF_8).use {
                it.readText()
            }
            val root = JSONObject(jsonText)
            val surahs = root.getJSONArray("surahs")
            val result = ArrayList<QuranVerse>(6236)
            var globalId = 1
            for (s in 0 until surahs.length()) {
                val surah = surahs.getJSONObject(s)
                val surahNum = surah.getInt("n")
                val surahName = surah.getString("name")
                val ayahs = surah.getJSONArray("ayahs")
                for (a in 0 until ayahs.length()) {
                    val ayah = ayahs.getJSONObject(a)
                    val ayahNum = ayah.getInt("v")
                    result.add(
                        QuranVerse(
                            id = globalId++,
                            arabic = ayah.getString("a"),
                            transliteration = ayah.getString("t"),
                            translation = ayah.optString("h", ""),
                            reference = "Surah $surahName $surahNum:$ayahNum"
                        )
                    )
                }
            }
            cachedVerses = result
            return result
        }

        private fun getScreenResolution(context: Context): Pair<Int, Int> {
            val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager
            if (windowManager != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    val bounds = windowManager.maximumWindowMetrics.bounds
                    if (bounds.width() > 0 && bounds.height() > 0) {
                        return bounds.width() to bounds.height()
                    }
                } else {
                    val metrics = DisplayMetrics()
                    @Suppress("DEPRECATION")
                    windowManager.defaultDisplay?.getRealMetrics(metrics)
                    if (metrics.widthPixels > 0 && metrics.heightPixels > 0) {
                        return metrics.widthPixels to metrics.heightPixels
                    }
                }
            }
            val fallback = context.resources.displayMetrics
            val w = if (fallback.widthPixels > 0) fallback.widthPixels else 1080
            val h = if (fallback.heightPixels > 0) fallback.heightPixels else 2400
            return w to h
        }

        private fun loadSavedBaseBitmap(context: Context, targetW: Int, targetH: Int): Bitmap? {
            val file = File(context.filesDir, BASE_BG_FILENAME)
            if (!file.exists()) return null

            val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeFile(file.absolutePath, boundsOpts)
            if (boundsOpts.outWidth <= 0 || boundsOpts.outHeight <= 0) return null

            var sampleSize = 1
            while (
                (boundsOpts.outWidth / sampleSize) > targetW * 2 &&
                (boundsOpts.outHeight / sampleSize) > targetH * 2
            ) {
                sampleSize *= 2
            }

            val decodeOpts = BitmapFactory.Options().apply {
                inSampleSize = sampleSize
                inPreferredConfig = Bitmap.Config.RGB_565
            }
            return BitmapFactory.decodeFile(file.absolutePath, decodeOpts)
        }

        private fun drawCenterCroppedBitmap(
            canvas: Canvas,
            bitmap: Bitmap,
            targetW: Int,
            targetH: Int
        ) {
            val srcRatio = bitmap.width.toFloat() / bitmap.height.toFloat()
            val dstRatio = targetW.toFloat() / targetH.toFloat()

            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (bitmap.height * dstRatio).toInt()
                val left = (bitmap.width - cropW) / 2
                Rect(left, 0, left + cropW, bitmap.height)
            } else {
                val cropH = (bitmap.width / dstRatio).toInt()
                val top = (bitmap.height - cropH) / 2
                Rect(0, top, bitmap.width, top + cropH)
            }

            val dstRect = Rect(0, 0, targetW, targetH)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
            canvas.drawBitmap(bitmap, srcRect, dstRect, paint)
        }

        private fun drawDefaultBackground(canvas: Canvas, width: Int, height: Int) {
            val gradient = LinearGradient(
                0f,
                0f,
                0f,
                height.toFloat(),
                intArrayOf(
                    Color.parseColor("#081C15"),
                    Color.parseColor("#09090B"),
                    Color.parseColor("#000000")
                ),
                floatArrayOf(0f, 0.55f, 1f),
                Shader.TileMode.CLAMP
            )
            val paint = Paint().apply { shader = gradient }
            canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), paint)
        }

        private fun loadSavedStyle(context: Context): QuranStyleConfig {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return QuranStyleConfig(
                positionId = prefs.getString(KEY_STYLE_POSITION, "center") ?: "center",
                verticalOffset = prefs.getInt(KEY_STYLE_OFFSET, 0),
                alignment = prefs.getString(KEY_STYLE_ALIGNMENT, "center") ?: "center",
                fontId = prefs.getString(KEY_STYLE_FONT, "amiri") ?: "amiri",
                textColor = prefs.getString(KEY_STYLE_COLOR, "#ffffff") ?: "#ffffff",
                fontSize = prefs.getInt(KEY_STYLE_FONT_SIZE, 22),
                showScrim = prefs.getBoolean(KEY_STYLE_SHOW_SCRIM, true),
                textShadow = prefs.getBoolean(KEY_STYLE_TEXT_SHADOW, true)
            )
        }

        private fun resolveLayoutAlignment(text: String, alignment: String): Layout.Alignment {
            if (alignment == "center") return Layout.Alignment.ALIGN_CENTER
            val isRtl = TextDirectionHeuristics.FIRSTSTRONG_LTR.isRtl(text, 0, text.length)
            return when (alignment) {
                "left" -> if (isRtl) Layout.Alignment.ALIGN_OPPOSITE else Layout.Alignment.ALIGN_NORMAL
                "right" -> if (isRtl) Layout.Alignment.ALIGN_NORMAL else Layout.Alignment.ALIGN_OPPOSITE
                else -> Layout.Alignment.ALIGN_CENTER
            }
        }

        private fun drawQuranOverlay(
            context: Context,
            canvas: Canvas,
            verse: QuranVerse,
            width: Int,
            height: Int
        ) {
            val style = loadSavedStyle(context)
            val outerMarginX = width * 0.075f
            val innerPadX = width * 0.055f
            val innerPadY = height * 0.024f
            val textMaxWidth = (width - (outerMarginX * 2f) - (innerPadX * 2f)).toInt().coerceAtLeast(200)

            val sizeScale = (style.fontSize / 22f).coerceIn(0.72f, 1.4f)
            val primaryColor = try {
                Color.parseColor(style.textColor)
            } catch (_: Exception) {
                Color.WHITE
            }
            val isDarkText = style.textColor.equals("#18181b", ignoreCase = true)
            val translitColor = if (isDarkText) Color.argb(215, 24, 24, 27) else Color.parseColor("#E4E4E7")
            val meaningColor = if (isDarkText) Color.argb(190, 24, 24, 27) else Color.parseColor("#D4D4D8")
            val refColor = if (isDarkText) Color.parseColor("#065F46") else Color.parseColor("#6EE7B7")
            val shadowColor = if (isDarkText) Color.argb(120, 255, 255, 255) else Color.argb(190, 0, 0, 0)

            val verseTypeface = when (style.fontId) {
                "bold-sans" -> Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
                "serif" -> Typeface.create(Typeface.SERIF, Typeface.BOLD)
                "mono" -> Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
                else -> cachedArabicTypeface ?: try {
                    Typeface.createFromAsset(context.assets, ARABIC_FONT_ASSET_PATH).also {
                        cachedArabicTypeface = it
                    }
                } catch (_: Exception) {
                    Typeface.DEFAULT
                }
            }

            val maxAllowedCardHeight = height * 0.64f
            var fitScale = 1.0f

            lateinit var arabicLayout: StaticLayout
            lateinit var translitLayout: StaticLayout
            var meaningLayout: StaticLayout? = null
            lateinit var refLayout: StaticLayout
            var gapArabicToTranslit = height * 0.016f
            var gapTranslitToMeaning = 0f
            var gapMeaningToRef = height * 0.012f
            var cardHeight = 0f

            for (attempt in 0 until 4) {
                val effectiveScale = sizeScale * fitScale
                val arabicPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = primaryColor
                    textSize = width * 0.058f * effectiveScale
                    typeface = verseTypeface
                    if (style.textShadow) {
                        setShadowLayer(8f, 0f, 3f, shadowColor)
                    }
                }

                val translitPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = translitColor
                    textSize = width * 0.031f * effectiveScale
                    typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
                    if (style.textShadow) {
                        setShadowLayer(6f, 0f, 2f, shadowColor)
                    }
                }

                val meaningPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = meaningColor
                    textSize = width * 0.0285f * effectiveScale
                    typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
                    if (style.textShadow) {
                        setShadowLayer(5f, 0f, 2f, shadowColor)
                    }
                }

                val refPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = refColor
                    textSize = (width * 0.025f * effectiveScale).coerceAtLeast(width * 0.018f)
                    typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
                    letterSpacing = 0.04f
                    if (!style.showScrim && style.textShadow) {
                        setShadowLayer(5f, 0f, 2f, shadowColor)
                    }
                }

                arabicLayout = StaticLayout.Builder
                    .obtain(verse.arabic, 0, verse.arabic.length, arabicPaint, textMaxWidth)
                    .setAlignment(resolveLayoutAlignment(verse.arabic, style.alignment))
                    .setLineSpacing(0f, 1.25f)
                    .setIncludePad(false)
                    .build()

                translitLayout = StaticLayout.Builder
                    .obtain(verse.transliteration, 0, verse.transliteration.length, translitPaint, textMaxWidth)
                    .setAlignment(resolveLayoutAlignment(verse.transliteration, style.alignment))
                    .setLineSpacing(0f, 1.25f)
                    .setIncludePad(false)
                    .build()

                meaningLayout = if (verse.translation.isNotBlank()) {
                    StaticLayout.Builder
                        .obtain(verse.translation, 0, verse.translation.length, meaningPaint, textMaxWidth)
                        .setAlignment(resolveLayoutAlignment(verse.translation, style.alignment))
                        .setLineSpacing(0f, 1.25f)
                        .setIncludePad(false)
                        .build()
                } else {
                    null
                }

                refLayout = StaticLayout.Builder
                    .obtain(verse.reference, 0, verse.reference.length, refPaint, textMaxWidth)
                    .setAlignment(resolveLayoutAlignment(verse.reference, style.alignment))
                    .setIncludePad(false)
                    .build()

                val spacingFactor = fitScale.coerceAtLeast(0.6f)
                gapArabicToTranslit = height * 0.016f * spacingFactor
                gapTranslitToMeaning = if (meaningLayout != null) height * 0.010f * spacingFactor else 0f
                gapMeaningToRef = height * 0.012f * spacingFactor

                val contentHeight = arabicLayout.height +
                    gapArabicToTranslit +
                    translitLayout.height +
                    gapTranslitToMeaning +
                    (meaningLayout?.height ?: 0) +
                    gapMeaningToRef +
                    refLayout.height
                cardHeight = contentHeight + (innerPadY * 2f)

                if (cardHeight <= maxAllowedCardHeight || fitScale <= 0.38f) {
                    break
                }
                val ratio = kotlin.math.sqrt((maxAllowedCardHeight / cardHeight).toDouble()).toFloat()
                fitScale = (fitScale * ratio * 0.94f).coerceAtLeast(0.36f)
            }

            val basePercent = when (style.positionId) {
                "top" -> 44f
                "bottom" -> 72f
                else -> 59f
            }
            val yPercent = (basePercent + style.verticalOffset).coerceIn(20f, 80f)
            val desiredCenterY = height * (yPercent / 100f)
            val minTop = height * 0.14f
            val maxTop = (height * 0.85f) - cardHeight
            val cardTop = (desiredCenterY - cardHeight / 2f).coerceIn(minTop, maxOf(minTop, maxTop))
            val cardRect = RectF(outerMarginX, cardTop, width - outerMarginX, cardTop + cardHeight)
            val cornerRadius = width * 0.055f

            if (style.showScrim) {
                val scrimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.argb(165, 9, 9, 11)
                }
                canvas.drawRoundRect(cardRect, cornerRadius, cornerRadius, scrimPaint)

                val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    this.style = Paint.Style.STROKE
                    strokeWidth = (width * 0.0025f).coerceAtLeast(2f)
                    color = Color.argb(42, 255, 255, 255)
                }
                canvas.drawRoundRect(cardRect, cornerRadius, cornerRadius, borderPaint)
            }

            val textLeft = outerMarginX + innerPadX
            var cursorY = cardTop + innerPadY

            canvas.save()
            canvas.translate(textLeft, cursorY)
            arabicLayout.draw(canvas)
            canvas.restore()

            cursorY += arabicLayout.height + gapArabicToTranslit

            canvas.save()
            canvas.translate(textLeft, cursorY)
            translitLayout.draw(canvas)
            canvas.restore()

            cursorY += translitLayout.height + gapTranslitToMeaning

            if (meaningLayout != null) {
                canvas.save()
                canvas.translate(textLeft, cursorY)
                meaningLayout.draw(canvas)
                canvas.restore()

                cursorY += meaningLayout.height
            }

            cursorY += gapMeaningToRef

            canvas.save()
            canvas.translate(textLeft, cursorY)
            refLayout.draw(canvas)
            canvas.restore()
        }
    }
}

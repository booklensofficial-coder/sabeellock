package com.lockscreenvault.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.WallpaperManager
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import android.util.Base64
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import java.io.ByteArrayInputStream
import java.io.File
import java.io.InputStream
import java.util.concurrent.Executors

@CapacitorPlugin(
    name = "LockWallpaper",
    permissions = [
        Permission(
            alias = "notifications",
            strings = [Manifest.permission.POST_NOTIFICATIONS]
        )
    ]
)
class LockWallpaperPlugin : Plugin() {

    private val executor = Executors.newSingleThreadExecutor()

    @PluginMethod
    fun setLockScreen(call: PluginCall) {
        val rawPath = call.getString("imagePath")
        if (rawPath.isNullOrBlank()) {
            call.reject("imagePath is required")
            return
        }

        val assetPath = resolveSafeWallpaperAssetPath(rawPath)
        if (assetPath == null) {
            call.reject("Invalid wallpaper asset path")
            return
        }

        val target = normalizeTarget(call.getString("target"))
        val withQuranVerse = call.getBoolean("withQuranVerse", true) ?: true

        executor.execute {
            try {
                val appContext = context.applicationContext
                appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putString(QuranLockService.KEY_WALLPAPER_TARGET, target)
                    .apply()

                if (withQuranVerse) {
                    val bytes = appContext.assets.open(assetPath).use { it.readBytes() }
                    File(appContext.filesDir, QuranLockService.BASE_BG_FILENAME).writeBytes(bytes)
                    QuranLockService.applyVerseWallpaper(
                        appContext,
                        advanceIndex = false,
                        target = target
                    )
                } else {
                    appContext.assets.open(assetPath).use { stream ->
                        applyWallpaperStream(stream, target)
                    }
                }

                val result = JSObject().apply {
                    put("success", true)
                    put("target", target)
                    put("assetPath", assetPath)
                    put("withQuranVerse", withQuranVerse)
                }
                call.resolve(result)
            } catch (ex: Exception) {
                call.reject("Failed to set wallpaper: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
            }
        }
    }

    @PluginMethod
    fun setLockScreenFromBase64(call: PluginCall) {
        val base64Image = call.getString("base64Image")
        if (base64Image.isNullOrBlank()) {
            call.reject("base64Image is required")
            return
        }

        val target = normalizeTarget(call.getString("target"))
        val withQuranVerse = call.getBoolean("withQuranVerse", true) ?: true

        executor.execute {
            try {
                val decodedBytes = decodeValidatedImageBytes(base64Image)
                if (decodedBytes == null) {
                    call.reject("Invalid or oversized image payload")
                    return@execute
                }

                val appContext = context.applicationContext
                appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putString(QuranLockService.KEY_WALLPAPER_TARGET, target)
                    .apply()

                if (withQuranVerse) {
                    File(appContext.filesDir, QuranLockService.BASE_BG_FILENAME).writeBytes(decodedBytes)
                    QuranLockService.applyVerseWallpaper(
                        appContext,
                        advanceIndex = false,
                        target = target
                    )
                } else {
                    ByteArrayInputStream(decodedBytes).use { stream ->
                        applyWallpaperStream(stream, target)
                    }
                }

                val result = JSObject().apply {
                    put("success", true)
                    put("target", target)
                    put("withQuranVerse", withQuranVerse)
                }
                call.resolve(result)
            } catch (ex: Exception) {
                call.reject("Failed to set custom wallpaper: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
            }
        }
    }

    @PluginMethod
    fun saveBaseBackground(call: PluginCall) {
        val base64Image = call.getString("base64Image")
        if (base64Image.isNullOrBlank()) {
            call.reject("base64Image is required")
            return
        }

        executor.execute {
            try {
                val decodedBytes = decodeValidatedImageBytes(base64Image)
                if (decodedBytes == null) {
                    call.reject("Invalid or oversized image payload")
                    return@execute
                }

                val appContext = context.applicationContext
                val targetFile = File(appContext.filesDir, QuranLockService.BASE_BG_FILENAME)
                targetFile.writeBytes(decodedBytes)

                val result = JSObject().apply {
                    put("success", true)
                    put("path", targetFile.absolutePath)
                }
                call.resolve(result)
            } catch (ex: Exception) {
                call.reject("Failed to save Quran lock background: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
            }
        }
    }

    @PluginMethod
    fun saveQuranStyle(call: PluginCall) {
        try {
            val positionId = when (call.getString("positionId")) {
                "top", "center", "bottom" -> call.getString("positionId")!!
                else -> "center"
            }
            val alignment = when (call.getString("alignment")) {
                "left", "center", "right" -> call.getString("alignment")!!
                else -> "center"
            }
            val fontId = when (call.getString("fontId")) {
                "amiri", "bold-sans", "serif", "mono" -> call.getString("fontId")!!
                else -> "amiri"
            }
            val rawColor = call.getString("textColor") ?: "#ffffff"
            val textColor = if (HEX_COLOR_REGEX.matches(rawColor)) rawColor else "#ffffff"
            val verticalOffset = (call.getInt("verticalOffset") ?: 0).coerceIn(-18, 18)
            val fontSize = (call.getInt("fontSize") ?: 22).coerceIn(16, 30)
            val showScrim = call.getBoolean("showScrim", true) ?: true
            val textShadow = call.getBoolean("textShadow", true) ?: true

            context.applicationContext
                .getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(QuranLockService.KEY_STYLE_POSITION, positionId)
                .putInt(QuranLockService.KEY_STYLE_OFFSET, verticalOffset)
                .putString(QuranLockService.KEY_STYLE_ALIGNMENT, alignment)
                .putString(QuranLockService.KEY_STYLE_FONT, fontId)
                .putString(QuranLockService.KEY_STYLE_COLOR, textColor)
                .putInt(QuranLockService.KEY_STYLE_FONT_SIZE, fontSize)
                .putBoolean(QuranLockService.KEY_STYLE_SHOW_SCRIM, showScrim)
                .putBoolean(QuranLockService.KEY_STYLE_TEXT_SHADOW, textShadow)
                .apply()

            call.resolve(JSObject().apply { put("success", true) })
        } catch (ex: Exception) {
            call.reject("Failed to save Quran style: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
        }
    }

    @PluginMethod
    fun applyCurrentQuranWallpaper(call: PluginCall) {
        val target = normalizeTarget(call.getString("target"))

        executor.execute {
            try {
                val appContext = context.applicationContext
                appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putString(QuranLockService.KEY_WALLPAPER_TARGET, target)
                    .apply()

                QuranLockService.applyVerseWallpaper(
                    appContext,
                    advanceIndex = false,
                    target = target
                )

                call.resolve(JSObject().apply {
                    put("success", true)
                    put("target", target)
                })
            } catch (ex: Exception) {
                call.reject("Failed to apply Quran wallpaper: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
            }
        }
    }

    @PluginMethod
    fun startQuranLockService(call: PluginCall) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            getPermissionState("notifications") != PermissionState.GRANTED
        ) {
            requestPermissionForAlias("notifications", call, "notificationsPermissionCallback")
            return
        }

        startServiceAndResolve(call)
    }

    @PermissionCallback
    private fun notificationsPermissionCallback(call: PluginCall) {
        startServiceAndResolve(call)
    }

    private fun startServiceAndResolve(call: PluginCall) {
        try {
            val appContext = context.applicationContext
            appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putBoolean(QuranLockService.KEY_SERVICE_ENABLED, true)
                .apply()

            val serviceIntent = Intent(appContext, QuranLockService::class.java)
            ContextCompat.startForegroundService(appContext, serviceIntent)

            call.resolve(buildStatusObject())
        } catch (ex: Exception) {
            call.reject("Failed to start Quran lock service: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
        }
    }

    @PluginMethod
    fun stopQuranLockService(call: PluginCall) {
        try {
            val appContext = context.applicationContext
            appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putBoolean(QuranLockService.KEY_SERVICE_ENABLED, false)
                .apply()

            val serviceIntent = Intent(appContext, QuranLockService::class.java)
            appContext.stopService(serviceIntent)

            call.resolve(buildStatusObject())
        } catch (ex: Exception) {
            call.reject("Failed to stop Quran lock service: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
        }
    }

    @PluginMethod
    fun getQuranLockStatus(call: PluginCall) {
        call.resolve(buildStatusObject())
    }

    @SuppressLint("BatteryLife")
    @PluginMethod
    fun requestBatteryOptimizationExemption(call: PluginCall) {
        try {
            val appContext = context.applicationContext
            val powerManager = appContext.getSystemService(Context.POWER_SERVICE) as? PowerManager
            val alreadyIgnoring = powerManager?.isIgnoringBatteryOptimizations(appContext.packageName) ?: false

            if (!alreadyIgnoring) {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:${appContext.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                try {
                    activity?.startActivity(intent) ?: appContext.startActivity(intent)
                } catch (_: Exception) {
                    val fallbackIntent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    activity?.startActivity(fallbackIntent) ?: appContext.startActivity(fallbackIntent)
                }
            }

            call.resolve(buildStatusObject())
        } catch (ex: Exception) {
            call.reject("Failed to open battery optimization settings: ${ex.localizedMessage ?: ex.javaClass.simpleName}", ex)
        }
    }

    private fun buildStatusObject(): JSObject {
        val appContext = context.applicationContext
        val prefs = appContext.getSharedPreferences(QuranLockService.PREFS_NAME, Context.MODE_PRIVATE)
        val enabled = prefs.getBoolean(QuranLockService.KEY_SERVICE_ENABLED, false)
        val notificationsGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getPermissionState("notifications") == PermissionState.GRANTED
        } else {
            true
        }
        val powerManager = appContext.getSystemService(Context.POWER_SERVICE) as? PowerManager
        val batteryOptimizationIgnored =
            powerManager?.isIgnoringBatteryOptimizations(appContext.packageName) ?: true
        val hasSavedBackground = File(appContext.filesDir, QuranLockService.BASE_BG_FILENAME).exists()

        return JSObject().apply {
            put("enabled", enabled)
            put("notificationsGranted", notificationsGranted)
            put("batteryOptimizationIgnored", batteryOptimizationIgnored)
            put("hasSavedBackground", hasSavedBackground)
        }
    }

    private fun applyWallpaperStream(stream: InputStream, target: String) {
        val wallpaperManager = WallpaperManager.getInstance(context.applicationContext)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            val flags = if (target == "both") {
                WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK
            } else {
                WallpaperManager.FLAG_LOCK
            }
            wallpaperManager.setStream(stream, null, true, flags)
        } else {
            wallpaperManager.setStream(stream)
        }
    }

    private fun normalizeTarget(rawTarget: String?): String =
        if (rawTarget == "both") "both" else "lock"

    private fun decodeValidatedImageBytes(base64Image: String): ByteArray? {
        if (base64Image.length > MAX_BASE64_LENGTH) return null
        val cleanBase64 = base64Image.substringAfter("base64,", base64Image)
        val decoded = Base64.decode(cleanBase64, Base64.DEFAULT)
        if (decoded.isEmpty() || decoded.size > MAX_IMAGE_BYTES) return null

        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(decoded, 0, decoded.size, bounds)
        if (
            bounds.outWidth !in 1..MAX_IMAGE_DIMENSION ||
            bounds.outHeight !in 1..MAX_IMAGE_DIMENSION
        ) {
            return null
        }

        return decoded
    }

    private fun resolveSafeWallpaperAssetPath(rawPath: String): String? {
        if (rawPath.contains('\u0000') || rawPath.contains("..") || rawPath.contains('\\')) {
            return null
        }

        val stripped = rawPath
            .removePrefix("https://localhost/")
            .removePrefix("http://localhost/")
            .removePrefix("file:///android_asset/")
            .trimStart('/')

        val normalized = if (stripped.startsWith("public/")) stripped else "public/$stripped"
        return if (SAFE_WALLPAPER_ASSET_REGEX.matches(normalized)) normalized else null
    }

    override fun handleOnDestroy() {
        executor.shutdown()
        super.handleOnDestroy()
    }

    companion object {
        private const val MAX_IMAGE_BYTES = 12 * 1024 * 1024
        private const val MAX_BASE64_LENGTH = 16 * 1024 * 1024
        private const val MAX_IMAGE_DIMENSION = 8192
        private val HEX_COLOR_REGEX = Regex("^#[0-9a-fA-F]{6}$")
        private val SAFE_WALLPAPER_ASSET_REGEX =
            Regex("^public/wallpapers/[a-zA-Z0-9._-]+\\.(jpg|jpeg|png|webp)$")
    }
}

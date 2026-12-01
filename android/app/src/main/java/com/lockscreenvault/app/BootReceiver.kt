package com.lockscreenvault.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != Intent.ACTION_BOOT_COMPLETED) return

        val prefs = context.getSharedPreferences(
            QuranLockService.PREFS_NAME,
            Context.MODE_PRIVATE
        )
        val isEnabled = prefs.getBoolean(QuranLockService.KEY_SERVICE_ENABLED, false)
        if (isEnabled) {
            val serviceIntent = Intent(context, QuranLockService::class.java)
            ContextCompat.startForegroundService(context, serviceIntent)
        }
    }
}

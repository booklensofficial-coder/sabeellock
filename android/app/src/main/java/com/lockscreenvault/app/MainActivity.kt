package com.lockscreenvault.app

import android.os.Bundle
import androidx.activity.EdgeToEdge
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(LockWallpaperPlugin::class.java)
        super.onCreate(savedInstanceState)
        EdgeToEdge.enable(this)
    }
}

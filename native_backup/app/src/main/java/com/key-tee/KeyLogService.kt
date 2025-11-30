package com.yourpackage

import android.accessibilityservice.AccessibilityService
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class KeyLogService : AccessibilityService() {

    private val LOG_FILENAME = "key_events.jsonl" // JSON Lines format
    private lateinit var logFile: File

    override fun onServiceConnected() {
        super.onServiceConnected()
        // Use internal storage. Private to the app. 
        // path: /data/user/0/com.yourpackage/files/key_events.jsonl
        logFile = File(filesDir, LOG_FILENAME)
        appendLog("{\"event\": \"SERVICE_STARTED\", \"timestamp\": ${System.currentTimeMillis()}}\n")
    }

    override fun onKeyEvent(event: KeyEvent?): Boolean {
        event?.let {
            // Only log ACTION_UP to avoid double entry (down + up)
            if (it.action == KeyEvent.ACTION_UP) {
                
                // 1. Capture Data
                val timestamp = System.currentTimeMillis()
                val keyCode = it.keyCode
                val label = it.displayLabel
                
                // 2. Format as dense JSON line
                val logEntry = "{\"ts\": $timestamp, \"code\": $keyCode, \"char\": \"$label\"}\n"
                
                // 3. Write to file (Stream/Tee)
                appendLog(logEntry)
            }
        }
        // Return false so the event propagates to the system/other apps normally
        return false 
    }

    private fun appendLog(text: String) {
        try {
            // 'true' for append mode
            FileOutputStream(logFile, true).use { stream ->
                stream.write(text.toByteArray())
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {}
    override fun onInterrupt() {}
}

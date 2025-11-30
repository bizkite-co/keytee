# Android Hardware Keyboard Interceptor: Log-File Architecture

## 1. Project Overview & Architecture

This project implements a secure, efficient hardware keyboard interceptor for Android. Instead of a complex event bus, we will use a decoupled **Producer-Consumer** architecture via the file system. This ensures the interception service remains lightweight and robust, buffering events to disk even if the UI (React Native) is not running.

### The Architecture: \"The Log Stream\"

1.  **Producer (Native Kotlin):** An `AccessibilityService` runs in the background. It intercepts hardware `KeyEvent`s and immediately writes them to a dense, structured log file (JSONL or CSV) in the app\'s private internal storage.

2.  **Storage (File System):** A rotating log file system (e.g., `key_events.log`) stored in the application\'s private directory (`Context.getFilesDir()`). This ensures data is secure and accessible only to your application (and the phone owner via strict file permissions).

3.  **Consumer (React Native):** The UI layer \"tails\" this log file. It reads new lines as they are written (polling or file watching) to display configuration or captured data to the user.

  [Component]{path-to-node="5,0,0,0"}         [Responsibility]{path-to-node="5,0,1,0"}                       [Tech Stack]{path-to-node="5,0,2,0"}
  ------------------------------------------- -------------------------------------------------------------- ----------------------------------------------------------------
  [**Interceptor**]{path-to-node="5,1,0,0"}   [Capture `onKeyEvent` globally.]{path-to-node="5,1,1,0"}       [Kotlin `AccessibilityService`]{path-to-node="5,1,2,0"}
  [**Writer**]{path-to-node="5,2,0,0"}        [Stream events to `key_events.log`.]{path-to-node="5,2,1,0"}   [Kotlin `FileOutputStream` (Buffered)]{path-to-node="5,2,2,0"}
  [**Storage**]{path-to-node="5,3,0,0"}       [Persist data securely.]{path-to-node="5,3,1,0"}               [Android Internal Storage (Private)]{path-to-node="5,3,2,0"}
  [**Reader**]{path-to-node="5,4,0,0"}        [Read/Tail log file for UI.]{path-to-node="5,4,1,0"}           [React Native + `react-native-fs`]{path-to-node="5,4,2,0"}

[]{.mat-mdc-button-persistent-ripple .mdc-button__ripple}[[[]{.export-sheets-icon _ngcontent-ng-c3151129961=""}[Export to Sheets]{_ngcontent-ng-c3151129961=""}]{.export-sheets-button _ngcontent-ng-c3151129961=""}]{.mdc-button__label}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

------------------------------------------------------------------------

## 2. CLI-First Environment Setup

This section provides the exact commands to set up the Android SDK on WSL (Ubuntu) without a GUI, addressing your previous question about the source of the tools.

### Step 1: Download & Configure Android Command-Line Tools

The `commandlinetools` package contains `sdkmanager`, which is required to install everything else.

1.  **Get the URL:** Go to the([https://developer.android.com/studio#command-tools](https://developer.android.com/studio#command-tools){.ng-star-inserted _ngcontent-ng-c1747074297="" target="_blank" rel="noopener" externallink="" _nghost-ng-c2184273745="" jslog="197247;track:generic_click,impression,attention;BardVeMetadataKey:[[\"r_c6b9ab4ae185e723\",\"c_c14838480d500b08\",null,\"\",null,null,null,null,1,null,null,1,1]]" hveid="0" decode-data-ved="1" ved="0CAAQ_4QMahgKEwi1wdq69ZWRAxUAAAAAHQAAAAAQvAM"}) and find the \"Command line tools only\" section. Copy the link for \"Linux\".

    -   *Current typical filename:* `commandlinetools-linux-11076708_latest.zip` (Version may vary).

2.  **Execute Install Commands (Copy & Paste):**

[Bash]{.ng-tns-c4228668850-137 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-137 _ngcontent-ng-c4228668850=""}
# 1. Create the standard SDK directory structure (CRITICAL STEP)
# Google's tools require a specific path structure: cmdline-tools/latest/bin
mkdir -p ~/android_sdk/cmdline-tools

# 2. Download the tools (Replace URL if a newer version exists)
cd ~/android_sdk
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O tools.zip

# 3. Unzip into a temp folder first
unzip -q tools.zip -d temp_tools

# 4. Move to the specific 'latest' directory expected by the SDK
mv temp_tools/cmdline-tools/* ~/android_sdk/cmdline-tools/latest/

# 5. Cleanup
rm tools.zip
rm -rf temp_tools
```

### Step 2: Set Environment Variables

Add these to your shell config (`~/.bashrc` or `~/.zshrc`) so your system knows where the SDK is.

[Bash]{.ng-tns-c4228668850-138 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-138 _ngcontent-ng-c4228668850=""}
export ANDROID_HOME=$HOME/android_sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
```

*Run `source ~/.bashrc` (or `.zshrc`) to apply changes.*

### Step 3: Install SDK Packages

Now `sdkmanager` will work. Install the platform SDK and build tools.

[Bash]{.ng-tns-c4228668850-139 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-139 _ngcontent-ng-c4228668850=""}
# Accept licenses (press 'y' repeatedly)
yes | sdkmanager --licenses

# Install Platform (Android 13 / API 33 is a good stable target)
# "platform-tools" gives you adb
sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.2"
```

------------------------------------------------------------------------

## 3. Native Implementation: The \"Tee\" Service

We will implement the `AccessibilityService` to intercept keys and write them to a private file.

### A. The Kotlin Service (`KeyLogService.kt`)

Create this file in `android/app/src/main/java/com/yourpackage/KeyLogService.kt`.

[Kotlin]{.ng-tns-c4228668850-140 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-140 _ngcontent-ng-c4228668850=""}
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
```

### B. Configuration (`AndroidManifest.xml` & `xml/service_config.xml`)

**1. `android/app/src/main/res/xml/service_config.xml`** This tells Android we want to filter key events.

[XML]{.ng-tns-c4228668850-141 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-141 _ngcontent-ng-c4228668850=""}
<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/accessibility_service_description"
    android:accessibilityEventTypes="typeAllMask"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="100"
    android:canRequestFilterKeyEvents="true"
    android:accessibilityFlags="flagRequestFilterKeyEvents" 
/>
```

**2. `android/app/src/main/AndroidManifest.xml`** Register the service inside the `<application>` tag.

[XML]{.ng-tns-c4228668850-142 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-142 _ngcontent-ng-c4228668850=""}
<service
    android:name=".KeyLogService"
    android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
    android:exported="false">
    <intent-filter>
        <action android:name="android.accessibilityservice.AccessibilityService" />
    </intent-filter>
    <meta-data
        android:name="android.accessibilityservice"
        android:resource="@xml/service_config" />
</service>
```

------------------------------------------------------------------------

## 4. React Native Implementation: The \"Tail\" Reader

Now, your UI simply reads the file. This is robust because if the UI crashes, the Service keeps logging. When the UI restarts, it can read the history.

We will use `react-native-fs` to read the file.

1.  **Install:** `npm install react-native-fs`

2.  **Implementation:**

[JavaScript]{.ng-tns-c4228668850-143 _ngcontent-ng-c4228668850=""}

[]{.mat-mdc-button-persistent-ripple .mdc-icon-button__ripple}[]{.mat-focus-indicator}[]{.mat-mdc-button-touch-target}

``` {.ng-tns-c4228668850-143 _ngcontent-ng-c4228668850=""}
import React, { useEffect, useState } from 'react';
import { Text, ScrollView, View } from 'react-native';
import RNFS from 'react-native-fs';

const LOG_FILE_PATH = `${RNFS.DocumentDirectoryPath}/key_events.jsonl`;

const LogViewer = () => {
  const [logs, setLogs] = useState();

  useEffect(() => {
    // Poll the file every 1 second (Simulating 'tail -f')
    const interval = setInterval(async () => {
      try {
        const fileExists = await RNFS.exists(LOG_FILE_PATH);
        if (fileExists) {
          // Read the content
          const content = await RNFS.readFile(LOG_FILE_PATH, 'utf8');
          
          // Split by newline to get lines
          const lines = content.trim().split('\n');
          
          // Take the last 10 lines for display
          const recentLines = lines.slice(-10).map(line => {
            try { return JSON.parse(line); } catch(e) { return null; }
          }).filter(Boolean);

          setLogs(recentLines.reverse());
        }
      } catch (err) {
        console.error("Failed to read log", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  },);

  return (
    <ScrollView>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Live Hardware Inputs:</Text>
      {logs.map((log, index) => (
        <View key={index} style={{ borderBottomWidth: 1, padding: 10 }}>
          <Text>Key Code: {log.code}</Text>
          <Text>Char: {log.char}</Text>
          <Text style={{ fontSize: 10, color: 'gray' }}>{new Date(log.ts).toLocaleTimeString()}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

export default LogViewer;
```

------------------------------------------------------------------------

## 5. Security & Deployment

### Why this approach is secure

-   **Scoped Storage:** By using `filesDir` (Internal Storage), the log file is sandboxed. Only your application (the Service and the UI) has permission to read/write this file. Other apps on the phone cannot read it.

-   **Phone Owner Control:** The user must explicitly enable the Accessibility Service in Settings. This is a strong, OS-level security gate that ensures the user is aware the app is monitoring input.

### Deployment Checklist

1.  **Manifest:** Ensure `BIND_ACCESSIBILITY_SERVICE` is requested.

2.  **Permissions:** No runtime permissions (like `READ_EXTERNAL_STORAGE`) are needed because we are using internal app storage.

3.  **Play Store:** If you publish this, you must declare why you use Accessibility Services. Since this is for a specific hardware keyboard utility, you will classify it as a \"tool\" or \"utility,\" but be prepared to provide a video demonstrating the functionality to Google\'s review team.

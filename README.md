# KeyTee - Hardware Keyboard Journal for Android

KeyTee is a headless Android utility designed for users who carry a physical hardware keyboard with their phone. It functions as a global journaling tool, allowing you to type notes, logs, and thoughts from any application context.

Unlike traditional keyloggers, KeyTee focuses on **semantic capture**: it buffers your input and only writes to the log when you hit `ENTER` or switch applications, preserving the context (the active app) of your thought.

## Features

*   **Global Capture:** Works over any app using an Android `AccessibilityService`.
*   **Smart Buffering:** Reconstructs typing into coherent lines, handling Backspace and Arrow keys as tokens.
*   **Context Aware:** Logs the active application package name (e.g., `com.android.chrome`) alongside your text.
*   **Lock Screen Support:** Can be launched and used over the lock screen for instant note-taking without unlocking.
*   **Debug Overlay:** Press `F12` to toggle a live, floating view of your current input buffer (requires "Display over other apps" permission).
*   **Local Storage:** Saves logs to a private CSV file (`key_events.csv`) accessible only to the app.
*   **Terminal UI:** A high-contrast, monospace React Native interface for reviewing your recent logs.

## Prerequisites

*   Android Device (Android 11+ recommended for Wireless Debugging).
*   Physical Hardware Keyboard (USB or Bluetooth).
*   Node.js & NPM.
*   Java JDK 17.
*   Android SDK Command Line Tools.

## Quick Start (CLI / WSL)

This project uses a `Makefile` to simplify the wireless debugging workflow.

### 1. Connect to Phone (Wireless)
Ensure your phone and computer are on the same Wi-Fi. Enable **Wireless Debugging** in Developer Options.

```bash
# If connecting for the first time (requires pairing code)
make pair-wireless

# If already paired (requires IP & Port)
make connect-wireless
```

### 2. Build & Deploy
```bash
make deploy
```
This will compile the APK and install it on your device.

### 3. Permissions Setup (One Time)
After installation, you must manually grant permissions on your device:
1.  **Accessibility Service:** Settings > Accessibility > Installed Apps > **KeyTee** -> **ON**.
2.  **Overlay (Optional for F12 Debug):** Settings > Apps > Special App Access > Display over other apps > **KeyTee** -> **ON**.

## Usage

*   **Typing:** Just type anywhere. Your text is buffered.
*   **Logging:** Press `ENTER` to save your buffer to the log. Switching apps also saves the buffer.
*   **Viewing Logs:** Open the KeyTee app to see the last 50 entries.
*   **Real-time Monitoring (PC):** Run `make logs` to tail the log file in your terminal.

## Development Commands

| Command | Description |
| :--- | :--- |
| `make help` | Show available commands. |
| `make start` | Start the Metro Bundler (React Native Server). |
| `make reverse` | Fix "Could not connect to development server" (port forwarding). |
| `make reload` | Reload the app JS bundle (simulates Shake -> Reload). |
| `make pull-logs` | Download the full CSV log to your computer. |

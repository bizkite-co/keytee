# KeyTee Development Plan

## Phase 1: Core Functionality (Completed)
- [x] **Native Interception:** Implement Kotlin `AccessibilityService` to capture hardware key events.
- [x] **Smart Buffering:** Buffer inputs in memory and flush on `ENTER` or `App Switch`.
- [x] **Context Logging:** Capture and log the active package name (source of the text).
- [x] **Storage:** Persist logs to a local `key_events.csv` file in app-private storage.
- [x] **UI Layer:** specific "Terminal-themed" React Native UI to view recent logs.
- [x] **Lock Screen Bypass:** Configure `MainActivity` to show over the lock screen for instant access.
- [x] **Debug Overlay:** Implement `F12` toggle for a floating input preview.

## Phase 2: Media Context Integration (Next Steps)
**Objective:** Enrich the log with environmental context, specifically what media is playing. This allows for "live commenting" on podcasts, audiobooks, or videos.

### 2.1 MediaController Service
- **Goal:** Access the system's `MediaSessionManager`.
- **Implementation:**
    - Create a `MediaSessionManager.OnActiveSessionsChangedListener`.
    - Requires `BIND_NOTIFICATION_LISTENER_SERVICE` permission (high-level permission).
    - Track the active `MediaController`.

### 2.2 Metadata Extraction
- **Goal:** Extract "Now Playing" info when a log entry is captured.
- **Data Points:**
    - App Name (e.g., "Audible", "YouTube").
    - Title (Track/Video Name).
    - **Timestamp:** Current playback position (e.g., "14:32").
- **Challenge:** Not all apps expose precise playback position via standard APIs.

### 2.3 Log Format Expansion
- **Update:** Expand `key_events.csv` schema.
- **New Schema:** `timestamp, package, content, media_app, media_title, media_position`

## Phase 3: Data Management & Export
**Objective:** Ensure the app remains performant and data is usable outside the phone.

- [ ] **Log Rotation:** Implement a daily file strategy (e.g., `2023-10-27.csv`) to prevent the main file from becoming unreadable.
- [ ] **Export API:** Create a simple HTTP server (inside the app) or a background job to sync logs to a user-defined endpoint (e.g., Obsidian, Notion, or a raw Git repo).
- [ ] **Command Processing:** (As requested) Implement a "Command Mode" where typing a specific prefix (e.g., `>>`) executes a script instead of just logging text.

## Phase 4: Accessibility Node Refinement
**Objective:** Improve the quality of captured text.

- [ ] **Hybrid Capture:** Investigate switching from "Raw Key Buffer" to "Accessibility Node Text Retrieval" for apps that support it.
    - *Benefit:* Captures the *exact* text in the box (perfect spelling/editing).
    - *Drawback:* Security restrictions (password fields) and complexity with "Send" buttons.
    - *Strategy:* Use "Raw Key Buffer" as a fallback when Node Retrieval fails.

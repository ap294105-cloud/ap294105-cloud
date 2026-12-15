# OmniStudy AI — Android Companion App

Kotlin + Jetpack Compose Android wrapper for **OmniStudy AI**, providing a mobile container around the React web workspace via `WebView`.

## Architecture

- **Entry Point** (`MainActivity.kt`): Enables edge-to-edge layout and mounts `StudyWebView` inside a Material 3 `Scaffold`.
- **WebView Configuration**: Enables JavaScript, DOM storage (`localStorage` for course notebooks and spaced-repetition state), viewport scaling, and mixed content compatibility.
- **Target URL**: Defaults to `http://10.0.2.2:5173`, mapping the Android Emulator loopback address to the local Vite frontend dev server.

## SDK & Toolchain

- **Application ID**: `com.example.omnistudyapp`
- **Minimum SDK**: `24`
- **Target / Compile SDK**: `36`
- **JVM Toolchain**: Java `17`
- **UI**: Jetpack Compose + Material 3

## Prerequisites

1. Start the OmniStudy AI backend (`backend/app.py`) on port `5000`.
2. Start the frontend dev server (`frontend/`) on port `5173`.

## Build & Test

From `android-app/`:

```bash
# Build debug APK (Windows: .\gradlew.bat assembleDebug)
./gradlew assembleDebug

# Run unit tests
./gradlew test

# Run instrumented UI tests (requires running emulator or device)
./gradlew connectedAndroidTest
```

> **Note**: `AndroidManifest.xml` enables `android:usesCleartextTraffic="true"` for local `http://10.0.2.2:5173` development; switch to an HTTPS origin and disable cleartext traffic before publishing a production release.

# Quick Capture for Obsidian

A minimal, high-speed Android application to capture transactions and notes directly into your Obsidian Vault's daily notes.

## Features
- 🚀 **Quick Capture**: Instant launch and input.
- 📱 **Interactive Widget**: Home screen widget to capture expenses without opening the app. Supports pagination for items and categories.
- 🏷️ **Smart Chips**: Configurable "Quick Tags" (e.g., #food, #bills) and "Quick Amounts".
- 📂 **Direct Vault Access**: Uses Android's Storage Access Framework (SAF) to write directly to your local Obsidian folder (no cloud required).
- ⚙️ **Configurable**: Customize your Vault location, Daily Note format (`YYYY-MM-DD.md`), and Section Header (`## Expenses`).

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+)
- Android Studio (for Native Builds)

### 2. Install Dependencies
```bash
npm install
```

### 3. Build for Android
Since this app uses Native Widgets (`react-native-android-widget`) and File System permissions, you **must** use a development build. Expo Go will not support the widget functionality.

**Arch Linux / General Setup:**
1. Install Android Studio and the Android SDK.
2. Ensure `JAVA_HOME` is set to Java 17 or 21 (React Native requirement).
   ```bash
   export JAVA_HOME=/path/to/java-17
   export ANDROID_HOME=$HOME/Android/Sdk
   ```
3. Generate the native directories and run:
   ```bash
   npx expo run:android
   ```

## Usage

1. **Configure Vault**:
   - Go to **Settings**.
   - Tap **Select Vault Folder** and grant access to your Obsidian Vault directory.
   - Set your **Section Header** (e.g., `## Expenses`).

2. **Capture**:
   - **In App**: Enter item, amount, tags, and tap Capture.
   - **Via Widget**: Tap the widget keys to select item/amount/category. The widget updates in the background and saves to your Daily Note.

## Project Structure
- `/app`: Expo Router screens (`index.tsx`, `settings.tsx`)
- `/components`: Reusable UI elements (`QuickCapWidget.tsx`)
- `/services`: Core Logic (`VaultService`, `SettingsService`)
- `widget-task-handler.tsx`: Background handler for Android Widget interactions.
- `app.json`: Configuration including Widget plugins.

## Tech Stack
- React Native (Expo SDK 52)
- Expo Router
- TypeScript
- React Native Android Widget
- Expo FileSystem (Storage Access Framework)

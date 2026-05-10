# AI Expense Tracker

A React Native + Expo expense tracker with local-first storage, AI-powered categorization, bank SMS auto-import, and interactive charts.

## Features

- **Local-first storage** — WatermelonDB (SQLite), encrypted at rest
- **Bank SMS auto-import** — reads bank transaction alerts on Android, filters OTPs automatically
- **Receipt scanning** — capture receipts with camera, AI extracts amount and vendor
- **AI categorization** — Claude API auto-categorizes expenses by vendor name
- **Animated dashboard** — Skia pie chart, Reanimated budget meters
- **PDF/CSV export** — monthly reports via expo-print + expo-sharing
- **Push notifications** — weekly summary + 80% budget alerts

## Setup

```bash
npm install
```

Add your Claude API key to `.env`:
```
CLAUDE_API_KEY=your_key_here
```

### iOS
```bash
npm run ios
```

### Android (SMS features require native build)
```bash
npm run prebuild:android
npm run android
```

## Architecture

- **Framework**: Expo SDK 54 + Expo Router v5
- **Database**: WatermelonDB with ExpoSQLiteAdapter
- **State**: Zustand (ephemeral UI) + WatermelonDB observables (persisted data)
- **Charts**: React Native Skia (pie) + Reanimated 3 (budget meters)
- **AI**: Claude Haiku for OCR extraction and vendor categorization
- **SMS**: Android-only via `react-native-get-sms-android` + native BroadcastReceiver

## SMS Privacy

All SMS processing is local-only. Raw SMS content is cleared from storage after a transaction is confirmed or rejected. No data is ever sent to any server except when using the Claude API for receipt scanning (image data only, never SMS content).

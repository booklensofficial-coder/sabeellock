# Credits, Licenses, and Third-Party Audit

## Fonts (100% Locally Bundled)
- **Amiri (`Amiri-Regular.ttf`)** — Licensed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**. Used for offline Arabic Quran verse rendering in `android/app/src/main/assets/fonts/Amiri-Regular.ttf` and `public/fonts/Amiri-Regular.ttf`.
- **Outfit (`@fontsource/outfit`)** — Licensed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**. Used for display headings and the simulated Android lock screen clock.

## Images & Assets
- **Wallpapers (`public/wallpapers/*.jpg`)** — Original project assets generated for this personal gallery.
- **App Icon / Favicon (`public/favicon.svg`)** — Original project SVG asset.
- **Quran Verse Dataset (`public/data/quran_verses.json`)** — Featured Arabic Quranic verses, phonetic transliteration, and Surah chapter/verse references for lock-screen wallpapers.
- **Complete Offline Quran Dataset (`public/data/full_quran.json`)** — All 114 Surahs / 6,236 Ayahs from `fawazahmed0/quran-api` (`ara-quranuthmanienc` Uthmani Arabic, `ara-quran-lad4` scholarly transliteration, and `urd-abulaalamaududi-la` Roman Urdu/Hinglish translation).

## Third-Party Runtime Dependencies Audit
All runtime dependencies are open-source and strictly offline:
- `react` & `react-dom` (MIT License)
- `@capacitor/core` & `@capacitor/android` (MIT License)
- `lucide-react` (ISC License)
- `@fontsource/outfit` (MIT / OFL-1.1)

**Zero analytics, advertising, telemetry, or crash-reporting SDKs are installed.**
`android.permission.INTERNET` is removed from `android/app/src/main/AndroidManifest.xml`.

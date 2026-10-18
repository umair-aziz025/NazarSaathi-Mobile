# NazarSaathi Mobile

An accessibility-first bilingual research prototype for Android built with Expo SDK 57, React Native, TypeScript, and local Android ML Kit integration.

> **Safety:** NazarSaathi is **not** a mobility aid. It cannot establish that a path, crossing, step, vehicle lane, or route is safe. Classifier labels are coarse, may be wrong, and will miss objects. Do not rely on it when walking on roads.

## Implementation status

| Feature | Status |
| --- | --- |
| Accessible mobile UI and bilingual labels | Implemented |
| Camera preview, switching and zoom | Implemented with Expo Camera |
| On-device ML Kit object detection | **Android native module implemented**; hardware validation pending |
| Continuous scene updates | **Manual analysis by default** to protect camera preview; optional automatic snapshots ~8 seconds apart, not video-frame-rate detection |
| Bounding boxes | Crop/mirror mapping from the captured image to camera preview; physical alignment unverified |
| Automatic descriptions | Only classified object categories, with changes and occasional recaps |
| English printed-text OCR | Android ML Kit Latin-script text recognizer implemented |
| Urdu printed-text OCR | **Not implemented** |
| Android voice input | Android SpeechRecognizer integrated with microphone permission handling |
| English/Urdu command parsing | Implemented; service availability and recognition quality depend on phone |
| iOS native detection and microphone input | **Not implemented**; typed commands and UI remain accessible |
| Checkpoints | Fictional examples only, **not** verified navigation |

The original synthetic detection demo was removed. The Android native module uses actual captured camera images and does **not** invent class labels. Google ML Kit's bundled generic classifier recognizes broad classes like food, plants, and household items. It is **not YOLO/COCO** and is not a pedestrian hazard detector.

## October 2026 mobile stabilization

- **App identity:** EAS pre-install generates a redesigned dark-jade icon, transparent splash mark, Android adaptive icon, and favicon with the built-in Node script. The native splash has a matching dark background and only hides after fonts/settings load.
- **Vision preview:** Full-screen camera in a native React Native Modal instead of a camera surface clipped inside a ScrollView. Shutter animation disabled, on-mount errors displayed. No automatic photo every 2 seconds; automatic analysis is **opt-in** at approximately 8-second intervals and can still interrupt preview.
- **Places scanner:** Full-screen QR/Code 128/EAN-13 camera with accessible Close button, permission checks and safe/plain-text scan results. Fictional checkpoints are not navigable real-world positions.
- **Voice:** **One microphone tap = one listening session**. No looping ASR restart. Repeated command/result IDs are suppressed, TTS cancels previous speech, and the listening animation is stopped when recognition ends. Speech output must not be allowed to auto-trigger microphone input.
- **Permissions:** Updated first-run onboarding requests CAMERA and RECORD_AUDIO after an explicit Continue action. Existing installs are sent through this one-time permission introduction; users can decline and manage access through system settings.
- **Settings:** Compact, accessible options, consistent contrast, and explicit spoken descriptions and automatic-analysis controls.
- **Voice routing:** Includes opening Places, scanning QR, opening Settings, enabling/disabling automatic analysis, camera controls, narration and language selection. Speech recognition only works when microphone permission is granted and the system ASR service supports the language.
- **Pending device validation:** New full-screen camera, Android permission prompts, Native SpeechRecognizer on specific Android skins, barcode camera, printed text OCR, bounding-box rotation/alignment, and physical performance still require a newly built preview APK and testing on the target device.

Native Android splash and launcher resources cannot be refreshed by JavaScript OTA updates; rebuild and reinstall the APK.

## Voice-first control (new, device testing required)

The app now has **one app-wide voice assistant** instead of separate microphone listeners on the Vision and Voice tabs. When users explicitly grant microphone permission in onboarding, hands-free voice control is enabled while the app is in the foreground. They can disable/re-enable it from the Voice tab or Settings, and say **"stop listening"** at any time to opt out.

SpeechRecognizer is **session-based**, not a true always-on wake-word engine. While voice control is enabled, the app starts another short listening session after the previous result/timeout; **listening pauses during text-to-speech** so speech output does not become a new command. Recognition is device-dependent and only works when Android provides a compatible speech service for en-US/ur-PK. Microphone permissions remain controlled by Android. If the app is closed or in background it does not listen; no background recording or wake-word detection is implemented. Accessibility services/OS permission prompts are still required for initial enablement.

The command router supports English/Urdu aliases and common verbs: **open/start/enable camera**, **close/stop/turn off camera**, **front/back/flip camera**, **what's in front of me**, **read text**, **open/close QR scanner**, **open places/settings/home**, **light/dark/automatic theme**, **switch to Urdu/English**, **zoom**, and **enable/disable automatic descriptions and speech feedback**. Each recognition result carries an ID; scene requests carry a separate unique route request ID, so repeating "what's in front" runs analysis again without stacking multiple camera screens.

Speaking **"open camera"** enables coarse, automatic ML Kit sampling and narration rather than requiring an Analyze button. This is still snapshot-based (about 8-second intervals): taking a photo can pause/flicker on certain Android camera drivers, and the classifier cannot provide reliable realtime object tracking or hazard navigation. **Frame-processor video inference is future work and this is not a safe mobility aid.** The visible Analyze button remains as an optional control for sighted helpers and screen readers.

## Android setup

**Requirements:** Node.js 22.13+, npm, Android Studio and an Android phone (recommended). Generated `android/` and `ios/` projects are intentionally gitignored; the native Android code lives in `modules/nazarsaathi-vision/`.

```bash
git clone https://github.com/umair-aziz025/NazarSaathi-Mobile.git
cd NazarSaathi-Mobile
npm install
npm run typecheck
npx expo prebuild --platform android
npx expo run:android --device
```

You must generate a **native development build**. **Expo Go will not load** the custom on-device ML Kit and Android speech modules. Initial compilation may need downloads from Google's Maven repositories. An Android phone must have a functioning Android speech-recognition service for voice input.

For an installable APK, `eas.json` includes an internal preview profile (requires Expo/EAS account and build setup):

```bash
npx eas-cli build --platform android --profile preview
```

### Configure data

Create a local `.env` (not checked into Git) with your public Supabase values:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

Do not place a Supabase service-role secret or other private API keys in mobile code.

## QR and barcode scanning

The **Places / Checkpoints** tab now has an optional **Scan QR / barcode** button using the existing `expo-camera` `CameraView` API. Supports QR, Code 128, and EAN-13 codes. This replaces the abandoned `expo-barcode-scanner` dependency (no previous app screen imported it). The scanner requires camera permission and opens only when requested.

When a scan matches a configured checkpoint code (plain `gate` or `nazarsaathi:checkpoint:gate`), the app selects the corresponding checkpoint and speaks its demo label. Other scanned values appear as text and can be spoken; scanned URLs are **never opened automatically**.

**Important:** Checkpoints are fictional/demo data. A QR code is not proof of physical location, the app does not validate venue placement, and no route is verified as safe. If checkpoint data is unavailable, generic code scanning still works without matching a checkpoint.

## Voice use

On the first run, the updated onboarding screen requests camera and microphone consent. In **Vision**, tapping **Start camera** opens a full-screen live preview. Tap **Analyze now** to sample the scene or enable slower automatic snapshots in Settings. The microphone icon allows one voice command per tap. Commands include:

- “Start camera”, “Stop camera”, “What is in front of me?”
- “Capture and analyze”, “Read this”, “Reading mode”, “Look mode”
- “Front camera”, “Back camera”, “Zoom in”, “Zoom out”
- “Describe continuously”, “Pause descriptions”
- “Speak Urdu”, “Speak English”, and common Urdu equivalents

The **Voice** screen supports native Android microphone recognition in a development build and a typed-command fallback. Speech output uses installed device voices; Urdu speech availability varies by device.

## How detection works

`CameraView` renders the live preview. While Vision mode is active, `useLiveVision` periodically captures a real image, passes its file URI to `modules/nazarsaathi-vision`, and uses ML Kit to return object boxes, labels and tracking IDs. Temporary snapshots are cleaned from app cache.

`lib/visionGeometry.ts` maps image coordinates into the preview using aspect-fill crop and horizontal mirroring for the front camera. This must be tested on portrait/landscape phones: hardware camera processing, image rotation and preview implementations differ.

Narration describes **possible categories** when labels change and gives occasional recaps. No prediction is treated as proof that space is empty or safe. Press *Read text* to run the Latin-script recognizer on the next sampled image.

The system is **sampled continuous analysis**, rather than 20–30 FPS video tracking; moving rapidly can miss objects between samples.

## Project organization

```text
app/(tabs)/vision.tsx            Camera UI, overlays and commands
app/(tabs)/voice.tsx             Spoken and typed command interface
hooks/useLiveVision.ts           Camera capture + native inference + narration
hooks/useSpeechRecognition.ts    Android/web speech recognition session controller
lib/nativeVision.ts              Optional native bridge, microphone permission
lib/visionGeometry.ts            Aspect fill / mirroring / narration policy
lib/voiceCommands.ts             English/Urdu intent parser
modules/nazarsaathi-vision/      Android ML Kit + SpeechRecognizer Expo module
plugins/withSpeechServiceQueries.js Android speech-service visibility
app.json                         Expo permissions and Android package name
```

## Testing and next steps

1. Run `npm run typecheck` locally; validate a full `expo run:android` native build. Builds have **not** yet been verified through this chat environment.
2. Test rear/front-camera boxes on several phones and across rotations; compare boxes with captured photographs.
3. Benchmark real capture latency and model accuracy on a low-end Android device; optimize before claiming real-time navigation.
4. Add a properly trained custom detector for more detailed object classes, with curated evaluation sets and checks against false alarms.
5. Add **Urdu OCR**, iOS native vision, and native voice support where validated.
6. Test TalkBack, VoiceOver, interruption, command confirmation, permissions and user comprehension with visually impaired participants.

## Web

The separate browser prototype is at [NazarSaathi](https://github.com/umair-aziz025/NazarSaathi). It uses browser-side models and is not the same runtime as this Android application.

---
NazarSaathi is a research project. Performance, detection accuracy, and accessibility have to be validated on real devices before any public safety-related use.

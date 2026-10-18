# NazarSaathi Mobile

**A bilingual, accessibility-first mobile companion — designed for a voice-first experience.**

NazarSaathi Mobile is an independent **React Native / Expo** research prototype for exploring camera-assisted interaction, spoken feedback, and accessible mobile design in **English and Urdu**. It prioritizes large touch targets, clear spoken status, readable contrast, and controls that work with screen readers.

> **Development status:** This is a research prototype, not a certified mobility aid. Real on-device object detection, native speech-to-text, and OCR still need to be integrated and tested. Do **not** use this app to decide whether a route, crossing, or obstacle is safe.

## App experience

| Area | Available now | Still to implement |
| --- | --- | --- |
| **Home & onboarding** | Modern responsive UI, bilingual copy and guided introduction | User testing with blind and low-vision participants |
| **Vision studio** | Camera permissions, live camera preview, front/rear switching, zoom and actual photo capture | Real ML inference, detections, bounding boxes and OCR |
| **Voice companion** | English/Urdu text-to-speech (subject to installed voices), command parsing, typed command fallback | Reliable native microphone speech recognition, hands-free interaction and wake-word handling |
| **Checkpoints** | Fictional checkpoint demo with descriptions | Verified real-world mapping and navigation (not suitable for safety-critical guidance) |
| **Settings** | Language, light/dark/system theme, and stored interface preferences | Voice-driven access to every setting on supported devices |

**Important:** An earlier scene-analyzer implementation generated example object names without processing camera images. Those outputs have been removed. The current native app must **not** claim to recognize objects until a real vision model is connected.

## Technology

- Expo and Expo Router
- React Native with TypeScript
- Expo Camera for preview and image capture
- Expo Speech for speech output
- AsyncStorage for persisted preferences
- Supabase for prototype checkpoint data and usage logging
- Lucide icons, custom components, and responsive light/dark styling

## Get started

**Prerequisites:** Node.js 22+, npm, and a supported Android/iOS development setup or compatible Expo Go environment.

1. Clone the repository:

   ```bash
   git clone https://github.com/umair-aziz025/NazarSaathi-Mobile.git
   cd NazarSaathi-Mobile
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Configure Supabase (required by the current `lib/supabase.ts` client). Create a local `.env` file containing your own project values:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-project-publishable-or-anon-key
   ```

   Use the public/anon key **only**, never the Supabase service-role secret. The local `.env` file is ignored by Git. If your Supabase tables are not configured, checkpoint fetching and usage logging may not function.

4. Launch the development server:

   ```bash
   npm run dev
   ```

   Follow Expo's terminal instructions to open the app on a supported device, emulator, or simulator. Native capabilities and speech voices can differ between devices and operating systems.

## Checks and builds

```bash
npm run typecheck
npm run build:web
```

The first command checks TypeScript. The second exports a web preview; it does **not** create an Android APK or iOS IPA. A native installable build needs a configured Android/iOS or Expo EAS build environment and physical-device validation.

## Project structure

```text
app/
  (tabs)/
    index.tsx         Home and feature launch
    vision.tsx        Live camera preview and photo capture
    voice.tsx         Voice UI and typed commands
    checkpoints.tsx   Fictional checkpoint demonstration
    settings.tsx      Appearance and language settings
  onboarding.tsx      Bilingual welcome flow
components/           Shared UI and animated vision mark
hooks/                App settings, camera integration boundary, speech
lib/                  Theme, translations, command parser, data access
assets/               Application icons and splash images
scripts/              Brand asset generation
supabase/             Database migration
```

## Accessibility principles

- **Nonvisual first:** make critical actions accessible with spoken prompts, screen-reader labels, and tactile-friendly control sizes.
- **User control:** request camera/microphone permissions explicitly; provide a clear way to stop camera and speech output.
- **Bilingual behavior:** distinguish the language of spoken output from the language-recognition capabilities actually available on a device.
- **No fabricated detections:** if a model is not ready, show and speak an accurate status rather than invented object names.
- **Safety:** never interpret an unidentified scene as a clear or safe path.

## Next milestones

1. Integrate and benchmark a real optimized **on-device object detector** (including low-end Android testing and measured accuracy/latency).
2. Implement native English/Urdu **speech recognition** and reliable interruption, confirmation, and repeat controls.
3. Add real **OCR** for printed English and Urdu text.
4. Conduct TalkBack/VoiceOver, contrast, performance, and usability tests with blind and low-vision participants.

---

**NazarSaathi Mobile** — built to make technology more accessible, one interaction at a time.

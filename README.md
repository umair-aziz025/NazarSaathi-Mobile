# NazarSaathi Mobile

A voice-first accessibility **research prototype** built with Expo Router, React Native and TypeScript.

## Experience

The visual system is a complete mobile-first refresh:
- bright, accessible ivory/teal surfaces and a sophisticated dark alternative
- deep-ink gradient hero panels with a softly animated optical mark
- custom five-destination floating navigation
- purpose-built home, onboarding, camera and voice screens
- larger touch targets, screen-reader labels and bilingual English/Urdu copy
- real Expo camera preview and local photo capture
- typed command fallback until native speech-to-text is integrated

### Important: prototype limitations

The initial Bolt project contained a scene hook that **generated object labels from a time-based random seed** and reported them as detections. That is not AI vision. The redesign removes these invented predictions. Camera preview and photo capture are real, but **native object detection, OCR and speech-to-text are not yet implemented**.

The Voice screen runs the existing command parser for typed input and can speak responses using the device's supported TTS voices. On native Android and iOS the current speech recognition hook is not implemented; browser recognition may work on supported web browsers. Urdu TTS requires a suitable installed/device voice.

Demo checkpoints are **fictional**. The app is **not an aid for safe walking, road crossing, or detecting hazards**. Never interpret an empty detection as a safe path.

## Getting started

Prerequisites: Node.js 22+ and a compatible Expo development environment.

\`\`\`sh
npm ci
npm run typecheck
npx expo start
\`\`\`

Use Expo Go where compatible, or an Expo development build when native plugins are required.

Web preview:

\`\`\`sh
npm run build:web
\`\`\`

## Code

- \`app/(tabs)/index.tsx\`: redesigned landing screen
- \`app/onboarding.tsx\`: bilingual introduction
- \`app/(tabs)/vision.tsx\`: real camera preview and photo capture
- \`app/(tabs)/voice.tsx\`: command UI and typed fallback
- \`app/(tabs)/checkpoints.tsx\`: fictional checkpoint demo
- \`app/(tabs)/settings.tsx\`: language and appearance preferences
- \`components/VisionOrb.tsx\`: motion-aware visual mark
- \`lib/theme.ts\`: semantic palettes, radii and type scale
- \`hooks/useCameraVision.ts\`: intentionally empty detector integration boundary pending genuine ML

## Next engineering milestones

1. Select a supported native inference runtime; integrate an optimized real model and measure inference FPS/latency on low-end Android phones.
2. Add native English/Urdu speech recognition with explicit permissions, push-to-talk or wake word controls, and on-device/cloud privacy disclosures.
3. Integrate real OCR with English and Urdu models.
4. Perform TalkBack, VoiceOver, low-vision contrast and field testing with users; validate all safety claims before deployment.

Do not treat attractive presentation or synthetic demos as proof of accessibility or recognition performance.

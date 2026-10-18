import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('root uses one shared assistant and only the provider owns speech recognition',()=>{
 const root=read('app/_layout.tsx');
 const provider=read('hooks/useVoiceAssistant.tsx');
 assert.match(root,/<VoiceAssistantProvider>/);
 assert.match(provider,/useSpeechRecognition\(settings\.language,speaking\)/);
 for(const screen of ['app/(tabs)/voice.tsx','app/(tabs)/vision.tsx']){
   const source=read(screen);
   assert.match(source,/useVoiceAssistant\(\)/);
   assert.doesNotMatch(source,/useSpeechRecognition\(/);
 }
});
test('voice mode starts after the initial permission approval and persists across tabs',()=>{
 const onboard=read('app/onboarding.tsx');
 assert.match(onboard,/voiceControlEnabled:micAllowed/);
 const provider=read('hooks/useVoiceAssistant.tsx');
 assert.match(provider,/AppState\.addEventListener/);
 assert.match(provider,/if\(speaking\)\{sr\.stop\(\);return;\}/);
 assert.match(provider,/requestNativeMicrophone\(\)/);
});
test('repeat voice requests get unique route identifiers',()=>{
 const provider=read('hooks/useVoiceAssistant.tsx');
 const vision=read('app/(tabs)/vision.tsx');
 assert.match(provider,/\+\+actionCount\.current/);
 assert.match(vision,/params\.request/);
 assert.match(vision,/handledAction\.current===request/);
});
test('hands-free scene mode enables automatic narration',()=>{
 const provider=read('hooks/useVoiceAssistant.tsx');
 assert.match(provider,/autoScanEnabled:true,visionMode:'look',narrationEnabled:true/);
 assert.match(provider,/navigate\('vision','analyze'\)/);
});

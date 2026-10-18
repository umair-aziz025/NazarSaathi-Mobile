const { withAndroidManifest } = require('expo/config-plugins');

/** Android 11+ package visibility for SpeechRecognizer.isRecognitionAvailable(). */
module.exports = function withSpeechServiceQueries(config) {
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    manifest.queries = manifest.queries || [];
    const action = 'android.speech.RecognitionService';
    const present = manifest.queries.some(q =>
      (q.intent || []).some(i => (i.action || []).some(a => a.$?.['android:name'] === action))
    );
    if (!present) {
      manifest.queries.push({
        intent: [{ action: [{ $: { 'android:name': action } }] }]
      });
    }
    return mod;
  });
};

import { Language } from './types';

type Dict = Record<string, { en: string; ur: string }>;

const STRINGS: Dict = {
  appName: { en: 'NazarSaathi', ur: 'نظر ساتھی' },
  tagline: {
    en: 'Your world, reimagined.',
    ur: 'آپ کی دنیا، نئے انداز میں۔',
  },
  onboardingTitle: {
    en: 'Welcome to NazarSaathi',
    ur: 'نظر ساتھی میں خوش آمدید',
  },
  onboardingBody: {
    en: 'NazarSaathi helps you understand your surroundings through live camera vision and natural voice interaction. It speaks Urdu and English.',
    ur: 'نظر ساتھی کیمرے اور آواز کے ذریعے آپ کے گرد و نواح کو سمجھنے میں مدد کرتا ہے۔ یہ اردو اور انگریزی دونوں بولتا ہے۔',
  },
  onboardingPermission: {
    en: 'For security, the app requires one tap before listening or speaking. It never activates the microphone silently.',
    ur: 'حفاظت کے لیے ایک بار ٹیپ کرنا ضروری ہے۔ ایپ کبھی خاموشی سے مائیکروفون نہیں چلاتی۔',
  },
  onboardingSafety: {
    en: 'Not intended for road crossing or obstacle avoidance. Do not rely on it as a substitute for a cane, guide dog, or trained human support.',
    ur: 'یہ سڑک پار کرنے یا رکاوٹوں سے بچنے کے لیے نہیں ہے۔ کن، گائیڈ کتے یا انسانی مدد کے متبادل کے طور پر استعمال نہ کریں۔',
  },
  start: { en: 'Start', ur: 'شروع کریں' },
  getStarted: { en: 'Get started', ur: 'آغاز کریں' },
  home: { en: 'Home', ur: 'گھر' },
  vision: { en: 'Vision', ur: 'ویژن' },
  voice: { en: 'Voice', ur: 'آواز' },
  checkpoints: { en: 'Checkpoints', ur: 'چیک پوائنٹس' },
  settings: { en: 'Settings', ur: 'ترتیبات' },
  cameraReady: {
    en: 'Camera ready. For better results, use the rear camera in good light.',
    ur: 'کیمرہ تیار ہے۔ بہتر نتائج کے لیے پچھلے کیمرے اور روشنی میں استعمال کریں۔',
  },
  cameraPermissionNeeded: {
    en: 'We need camera permission to show the live view.',
    ur: 'لائیو ویو کے لیے کیمرے کی اجازت درکار ہے۔',
  },
  grantPermission: { en: 'Grant permission', ur: 'اجازت دیں' },
  micPermissionNeeded: {
    en: 'We need microphone permission to listen to your commands.',
    ur: 'آپ کے احکامات کے لیے مائیکروفون کی اجازت درکار ہے۔',
  },
  listening: { en: 'Listening…', ur: 'سن رہا ہے…' },
  notListening: { en: 'Tap to speak', ur: 'بولنے کے لیے ٹیپ کریں' },
  lastHeard: { en: 'Last heard', ur: 'آخری سنا گیا' },
  none: { en: 'none', ur: 'کچھ نہیں' },
  startCamera: { en: 'Start camera', ur: 'کیمرہ چلائیں' },
  stopCamera: { en: 'Stop camera', ur: 'کیمرہ بند کریں' },
  capture: { en: 'Capture and analyze', ur: 'تصویر لیں اور بتائیں' },
  flipCamera: { en: 'Flip camera', ur: 'کیمرہ پلٹیں' },
  frontCamera: { en: 'Front camera', ur: 'سامنے والا کیمرہ' },
  backCamera: { en: 'Back camera', ur: 'پیچھے والا کیمرہ' },
  descriptionsOn: { en: 'Descriptions ON', ur: 'بیان چالو' },
  descriptionsOff: { en: 'Descriptions OFF', ur: 'بیان بند' },
  pauseDescriptions: { en: 'Pause descriptions', ur: 'بتانا بند کرو' },
  resumeDescriptions: {
    en: 'Resume descriptions',
    ur: 'مسلسل بتاؤ',
  },
  detectingObjects: {
    en: 'Detecting objects in the scene…',
    ur: 'منظر میں چیزیں شناخت کی جا رہی ہیں…',
  },
  noObjectsYet: {
    en: 'Point the camera around the room to begin detection.',
    ur: 'شناخت شروع کرنے کے لیے کیمرے کا رخ کمرے کی طرف کریں۔',
  },
  detected: { en: 'Detected', ur: 'شناخت شدہ' },
  confidence: { en: 'confidence', ur: 'یقین' },
  zoomIn: { en: 'Zoom in', ur: 'زوم بڑھاؤ' },
  zoomOut: { en: 'Zoom out', ur: 'زوم کم کرو' },
  focusAssist: { en: 'Focus assist', ur: 'چھوٹی چیزیں تلاش' },
  moreDetections: { en: 'More detections', ur: 'زیادہ چیزیں' },
  fastModel: { en: 'Fast model', ur: 'تیز ماڈل' },
  detailedModel: { en: 'Detailed model', ur: 'بہتر ماڈل' },
  readingMode: { en: 'Reading mode', ur: 'پڑھنے کا موڈ' },
  lookMode: { en: 'Look & listen', ur: 'دیکھو اور سنو' },
  language: { en: 'Language', ur: 'زبان' },
  english: { en: 'English', ur: 'انگریزی' },
  urdu: { en: 'Urdu', ur: 'اردو' },
  theme: { en: 'Theme', ur: 'تھیم' },
  autoTheme: { en: 'Auto', ur: 'آٹو' },
  lightTheme: { en: 'Light theme', ur: 'سفید تھیم' },
  darkTheme: { en: 'Dark theme', ur: 'گہرا تھیم' },
  sayToHearMenu: {
    en: 'Say "Available functions" or "اختیارات بتاؤ" to hear the full menu.',
    ur: 'مکمل فہرست سننے کے لیے "Available functions" یا "اختیارات بتاؤ" کہیں۔',
  },
  voiceCompanionTitle: {
    en: 'Voice companion',
    ur: 'آواز ساتھی',
  },
  voiceCompanionBody: {
    en: 'Live descriptions are on by default. Ask questions or say "Pause descriptions" whenever you want quiet.',
    ur: 'بیان پہلے سے چالو ہے۔ سوال پوچھیں یا "بتانا بند کرو" کہیں جب بھی چاہیں خاموشی۔',
  },
  availableCommands: { en: 'Available commands', ur: 'دستیاب احکامات' },
  checkpointsTitle: {
    en: 'Explore checkpoints',
    ur: 'چیک پوائنٹس دیکھیں',
  },
  checkpointsBody: {
    en: 'Fictional demo checkpoints, not real mapped routes. A safe way to demonstrate structured wayfinding.',
    ur: 'فرضی چیک پوائنٹس، حقیقی نقشے نہیں۔ ساختہ راستے دکھاننے کا محفوظ طریقہ۔',
  },
  scanCheckpoint: { en: 'Scan a checkpoint', ur: 'چیک پوائنٹس سکین کریں' },
  noCheckpointDetected: {
    en: 'Point the camera at a checkpoint code.',
    ur: 'کیمرے کا رخ کوڈ کی طرف کریں۔',
  },
  youAreAt: { en: 'You are at', ur: 'آپ یہاں ہیں' },
  pathsAvailable: { en: 'Paths available', ur: 'دستیاب راستے' },
  help: { en: 'Help', ur: 'مدد' },
  undo: { en: 'Undo last change', ur: 'پچھلی سیٹنگ' },
  currentSettings: { en: 'Current settings', ur: 'موجودہ ترتیبات' },
  builtWithResponsibility: {
    en: 'Built with responsibility',
    ur: 'ذمہ داری کے ساتھ بنایا گیا',
  },
  disclaimer: {
    en: 'NazarSaathi is a research prototype, not a certified mobility aid. It cannot determine whether a path is safe, detect every hazard, or replace a cane, guide dog, or human assistance.',
    ur: 'نظر ساتھی ایک تحقیقی نمونہ ہے، تصدیق شدہ سفر کا آلہ نہیں۔ یہ طے نہیں کر سکتا کہ راستہ محفوظ ہے، ہر خطرے کو نہیں پکڑ سکتا، اور کن یا انسانی مدد کا متبادل نہیں۔',
  },
  micBlocked: {
    en: 'Speech recognition is not available in this browser. On Android use Chrome; on iPhone use Safari. Open the link in the actual browser, not inside WhatsApp or Facebook.',
    ur: 'اس براؤزر میں آواز شناخت دستیاب نہیں۔ اینڈرائیڈ پر کروم، آئی فون پر سفاری استعمال کریں۔ لنک اصل براؤزر میں کھولیں، واٹس ایپ یا فیس بک کے اندر نہیں۔',
  },
  spokenLanguageSwitched: {
    en: 'Now speaking English.',
    ur: 'اب اردو میں بات ہو گی۔',
  },
  narrationPaused: {
    en: 'Descriptions paused.',
    ur: 'بتانا بند کر دیا گیا۔',
  },
  narrationResumed: {
    en: 'Descriptions resumed.',
    ur: 'مسلسل بیان شروع ہو گیا۔',
  },
  cameraFlippedToFront: {
    en: 'Front camera.',
    ur: 'سامنے والا کیمرہ۔',
  },
  cameraFlippedToBack: {
    en: 'Back camera.',
    ur: 'پیچھے والا کیمرہ۔',
  },
  modelSwitchedFast: {
    en: 'Fast model.',
    ur: 'تیز ماڈل۔',
  },
  modelSwitchedDetailed: {
    en: 'Detailed model.',
    ur: 'بہتر ماڈل۔',
  },
  themeSwitchedLight: {
    en: 'Light theme.',
    ur: 'سفید تھیم۔',
  },
  themeSwitchedDark: {
    en: 'Dark theme.',
    ur: 'گہرا تھیم۔',
  },
  themeSwitchedAuto: {
    en: 'Auto theme. Following your device.',
    ur: 'آٹو تھیم۔ آپ کی ڈیوائس کے مطابق۔',
  },
  zoomIncreased: {
    en: 'Zoom increased.',
    ur: 'زوم بڑھا دیا گیا۔',
  },
  zoomDecreased: {
    en: 'Zoom decreased.',
    ur: 'زوم کم کر دیا گیا۔',
  },
  focusAssistOn: {
    en: 'Focus assist on.',
    ur: 'چھوٹی چیزیں تلاش چالو۔',
  },
  moreDetectionsOn: {
    en: 'More detections.',
    ur: 'زیادہ چیزیں چالو۔',
  },
  photoCaptured: {
    en: 'Photo captured. Analyzing.',
    ur: 'تصویر لی گئی۔ بتایا جا رہا ہے۔',
  },
  noCommandHeard: {
    en: 'No command heard.',
    ur: 'کوئی حکم نہیں سنا گیا۔',
  },
  unrecognized: {
    en: 'I did not understand that.',
    ur: 'میں سمجھا نہیں۔',
  },
  onboardingComplete: {
    en: 'You are all set. Tap Vision or Voice to begin.',
    ur: 'آپ تیار ہیں۔ شروع کرنے کے لیے ویژن یا آواز پر ٹیپ کریں۔',
  },
  quickActions: { en: 'Quick actions', ur: 'فوری اقدامات' },
  liveInsights: { en: 'Live insights', ur: 'لائیو جھلکیاں' },
  recentObjects: { en: 'Recent objects', ur: 'حالیہ چیزیں' },
  nothingYet: { en: 'Nothing detected yet.', ur: 'ابھی کچھ نہیں ملا۔' },
  resetSettings: { en: 'Reset to defaults', ur: 'ڈیفالٹ پر ری سیٹ' },
  done: { en: 'Done', ur: 'ہو گیا' },
  startReading: { en: 'Start reading', ur: 'پڑھنا شروع کرو' },
  stopReading: { en: 'Stop reading', ur: 'پڑھنا بند کرو' },
  save: { en: 'Save', ur: 'محفوظ کریں' },
  cancel: { en: 'Cancel', ur: 'منسوخ' },
  voiceUnsupported: {
    en: 'Voice recognition may be limited on this device.',
    ur: 'اس ڈیوائس پر آواز شناخت محدود ہو سکتی ہے۔',
  },
  cameraOff: { en: 'Camera is off', ur: 'کیمرہ بند ہے' },
  readingModeActive: {
    en: 'Reading mode active.',
    ur: 'پڑھنے کا موڈ چالو۔',
  },
  lookModeActive: {
    en: 'Look and listen mode active.',
    ur: 'دیکھو اور سنو موڈ چالو۔',
  },
  checkpointAnnounced: {
    en: 'Checkpoint announced.',
    ur: 'چیک پوائنٹ بتا دیا گیا۔',
  },
};

export function t(key: keyof typeof STRINGS, lang: Language): string {
  const entry = STRINGS[key];
  if (!entry) return String(key);
  return entry[lang];
}

export function tx(
  key: keyof typeof STRINGS,
  lang: Language
): { en: string; ur: string } {
  return STRINGS[key] ?? { en: String(key), ur: String(key) };
}

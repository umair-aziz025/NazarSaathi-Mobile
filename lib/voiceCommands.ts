import type { Language, VoiceCommandResult } from './types';

// Bilingual voice command parser.
// Recognizes intents in English and Urdu (romanized + nastaliq fragments).
// Returns a normalized action code the app can dispatch on.

export const COMMAND_ACTIONS = [
  'flip_camera',
  'front_camera',
  'back_camera',
  'enable_vision',
  'start_reading',
  'reading_mode',
  'look_mode',
  'next_mode',
  'previous_mode',
  'fast_model',
  'detailed_model',
  'more_detections',
  'focus_assist_on',
  'zoom_in',
  'zoom_out',
  'describe_continuously',
  'pause_descriptions',
  'speak_urdu',
  'speak_english',
  'light_theme',
  'dark_theme',
  'capture',
  'take_picture_read',
  'read_this',
  'help',
  'available_functions',
  'current_settings',
  'undo_last_change',
  'start_camera',
  'stop_camera',
  'what_is_in_front',
  'auto_scan_on',
  'auto_scan_off',
  'open_places',
  'open_settings',
  'scan_barcode',
] as const;

export type CommandAction = (typeof COMMAND_ACTIONS)[number];

type Rule = {
  action: CommandAction;
  patterns: string[];
};

const RULES: Rule[] = [
  { action: 'auto_scan_off', patterns: ['stop automatic detection', 'automatic scanning off', 'disable auto scan', 'آٹو اسکین بند', 'خودکار شناخت بند'] },
  { action: 'auto_scan_on', patterns: ['start automatic detection', 'automatic scanning on', 'enable auto scan', 'آٹو اسکین چالو', 'خودکار شناخت چالو'] },
  { action: 'open_places', patterns: ['open places', 'show checkpoints', 'open checkpoints', 'جگہوں پر جاؤ', 'چیک پوائنٹس کھولو'] },
  { action: 'open_settings', patterns: ['open settings', 'show settings', 'ترتیبات کھولو', 'سیٹنگز کھولو'] },
  { action: 'scan_barcode', patterns: ['scan qr', 'scan barcode', 'scan a code', 'کیو آر اسکین', 'بارکوڈ اسکین'] },
  {
    action: 'flip_camera',
    patterns: ['flip camera', 'camera flip', 'کیمرہ پلٹ', 'پلٹ کیمرہ'],
  },
  {
    action: 'front_camera',
    patterns: ['front camera', 'سامنے والا کیمرہ', 'فرنٹ کیمرہ', 'سامنے کیمرہ'],
  },
  {
    action: 'back_camera',
    patterns: ['back camera', 'پیچھے والا کیمرہ', 'بیک کیمرہ', 'پیچھے کیمرہ'],
  },
  {
    action: 'enable_vision',
    patterns: ['enable vision', 'start vision', 'select vision', 'vision on', 'open vision', 'ویژن چالو', 'ویژن آن', 'ویژن منتخب'],
  },
  {
    action: 'start_reading',
    patterns: ['start reading', 'enable reading', 'select reading', 'read mode', 'پڑھنا شروع کرو', 'پڑھنا شروع'],
  },
  {
    action: 'reading_mode',
    patterns: ['reading mode', 'پڑھنے والا موڈ', 'پڑھنے کا موڈ', 'ریڈنگ موڈ'],
  },
  {
    action: 'look_mode',
    patterns: ['look and listen', 'look mode', 'detect objects', 'object mode', 'دیکھو اور سنو', 'شناخت والا موڈ'],
  },
  {
    action: 'next_mode',
    patterns: ['next mode', 'اگلا موڈ'],
  },
  {
    action: 'previous_mode',
    patterns: ['previous mode', 'پچھلا موڈ'],
  },
  {
    action: 'fast_model',
    patterns: ['fast model', 'تیز ماڈل'],
  },
  {
    action: 'detailed_model',
    patterns: ['detailed model', 'better model', 'بہتر ماڈل'],
  },
  {
    action: 'more_detections',
    patterns: ['more detections', 'زیادہ چیزیں', 'زیادہ شناخت'],
  },
  {
    action: 'focus_assist_on',
    patterns: [
      'focus assist on',
      'focus assist',
      'چھوٹی چیزیں تلاش',
      'فوکس اسسٹ',
    ],
  },
  {
    action: 'zoom_in',
    patterns: ['zoom in', 'زوم بڑھاؤ', 'زوم زیادہ'],
  },
  {
    action: 'zoom_out',
    patterns: ['zoom out', 'زوم کم کرو', 'زوم کم'],
  },
  {
    action: 'describe_continuously',
    patterns: ['describe continuously', 'مسلسل بتاؤ', 'مسلسل بیان'],
  },
  {
    action: 'pause_descriptions',
    patterns: ['pause descriptions', 'بتانا بند کرو', 'بیان بند'],
  },
  {
    action: 'speak_urdu',
    patterns: ['speak urdu', 'اردو بولو', 'urdu please', 'switch to urdu', 'change language to urdu', 'اردو میں بات کرو'],
  },
  {
    action: 'speak_english',
    patterns: ['speak english', 'english please', 'انگریزی بولو', 'switch to english', 'change language to english'],
  },
  {
    action: 'light_theme',
    patterns: ['white theme', 'light theme', 'سفید تھیم', 'لائٹ تھیم'],
  },
  {
    action: 'dark_theme',
    patterns: ['dark theme', 'گہرا تھیم', 'ڈارک تھیم'],
  },
  {
    action: 'capture',
    patterns: [
      'capture and analyze',
      'take a picture',
      'تصویر کھینچو',
      'تصویر لیں',
    ],
  },
  {
    action: 'take_picture_read',
    patterns: [
      'take a picture and read',
      'کیمرے سے پڑھو',
      'تصویر پڑھو',
    ],
  },
  {
    action: 'read_this',
    patterns: ['read this', 'یہ پڑھو', 'پڑھو یہ'],
  },
  {
    action: 'help',
    patterns: ['help', 'مدد', 'ہیلپ'],
  },
  {
    action: 'available_functions',
    patterns: ['available functions', 'اختیارات بتاؤ', 'اختیارات'],
  },
  {
    action: 'current_settings',
    patterns: ['current settings', 'موجودہ ترتیبات', 'حالیہ سیٹنگ'],
  },
  {
    action: 'undo_last_change',
    patterns: ['undo last change', 'پچھلی سیٹنگ', 'انڈو'],
  },
  {
    action: 'start_camera',
    patterns: ['start camera', 'کیمرہ چلاؤ', 'کیمرہ آن'],
  },
  {
    action: 'stop_camera',
    patterns: ['stop camera', 'کیمرہ بند', 'کیمرہ بند کرو'],
  },
  {
    action: 'what_is_in_front',
    patterns: [
      "what's in front",
      'what is in front',
      'سامنے کیا ہے',
      'سامنے کیا ہے؟',
    ],
  },
];

// "speak_urdu" rule accidentally matches "انگریزی بولو" (speak English) —
// that entry is wrong. Fix by ordering: speak_english must be tested first.
// We handle this with a special-case below.

export function parseVoiceCommand(
  text: string,
  _lang: Language
): VoiceCommandResult {
  const lower = text.toLowerCase().trim();
  if (!lower) {
    return { action: 'noop', rawText: text, matched: false };
  }

  // Special: "انگریزی بولو" means speak English; "اردو بولو" means speak Urdu.
  if (lower.includes('انگریزی') || lower.includes('english')) {
    if (lower.includes('بولو') || lower.includes('speak') || lower.includes('switch') || lower.includes('change') || lower.includes('بات')) {
      return { action: 'speak_english', rawText: text, matched: true };
    }
  }
  if (lower.includes('اردو') || lower.includes('urdu')) {
    if (lower.includes('بولو') || lower.includes('speak')) {
      return { action: 'speak_urdu', rawText: text, matched: true };
    }
  }

  for (const rule of RULES) {
    if (rule.action === 'speak_urdu' || rule.action === 'speak_english') {
      continue; // handled above
    }
    for (const p of rule.patterns) {
      if (lower.includes(p.toLowerCase())) {
        return { action: rule.action, rawText: text, matched: true };
      }
    }
  }

  return { action: 'unrecognized', rawText: text, matched: false };
}

export const ALL_COMMAND_PHRASES: { en: string; ur: string }[] = [
  { en: 'Open places', ur: 'چیک پوائنٹس کھولو' },
  { en: 'Scan QR', ur: 'کیو آر اسکین' },
  { en: 'Open settings', ur: 'سیٹنگز کھولو' },
  { en: 'Automatic scanning on', ur: 'آٹو اسکین چالو' },
  { en: 'Automatic scanning off', ur: 'آٹو اسکین بند' },
  { en: 'Fill camera frame', ur: 'کیمرہ فل کرو' },
  { en: 'Front camera', ur: 'فرنٹ کیمرہ' },
  { en: 'Back camera', ur: 'بیک کیمرہ' },
  { en: 'Enable vision', ur: 'ویژن چالو' },
  { en: 'Start reading', ur: 'پڑھنا شروع کرو' },
  { en: 'Reading mode', ur: 'شناخت والا موڈ' },
  { en: 'Next mode', ur: 'اگلا موڈ' },
  { en: 'Previous mode', ur: 'پچھلا موڈ' },
  { en: 'Fast model', ur: 'تیز ماڈل' },
  { en: 'Detailed model', ur: 'بہتر ماڈل' },
  { en: 'More detections', ur: 'زیادہ چیزیں' },
  { en: 'Focus assist on', ur: 'چھوٹی چیزیں تلاش' },
  { en: 'Zoom in', ur: 'زوم بڑھاؤ' },
  { en: 'Describe continuously', ur: 'مسلسل بتاؤ' },
  { en: 'Pause descriptions', ur: 'بتانا بند کرو' },
  { en: 'Speak Urdu', ur: 'اردو بولو' },
  { en: 'Speak English', ur: 'انگریزی بولو' },
  { en: 'White theme', ur: 'سفید تھیم' },
  { en: 'Dark theme', ur: 'گہرا تھیم' },
  { en: 'Capture and analyze', ur: 'تصویر کھینچو' },
  { en: 'Take a picture and read', ur: 'کیمرے سے پڑھو' },
  { en: 'Read this', ur: 'یہ پڑھو' },
  { en: 'Help', ur: 'مدد' },
  { en: 'Available functions', ur: 'اختیارات بتاؤ' },
  { en: 'Current settings', ur: 'موجودہ ترتیبات' },
  { en: 'Undo last change', ur: 'پچھلی سیٹنگ' },
  { en: "What's in front?", ur: 'سامنے کیا ہے؟' },
];

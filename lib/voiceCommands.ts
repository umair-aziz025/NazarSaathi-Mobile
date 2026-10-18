import type { Language, VoiceCommandResult } from './types';

export const COMMAND_ACTIONS = [
  'start_camera','stop_camera','front_camera','back_camera','flip_camera',
  'capture','what_is_in_front','read_this','reading_mode','look_mode',
  'scan_barcode','close_scanner','open_places','open_settings','open_home','open_voice',
  'zoom_in','zoom_out','describe_continuously','pause_descriptions',
  'auto_scan_on','auto_scan_off','speak_urdu','speak_english',
  'light_theme','dark_theme','auto_theme','toggle_theme','toggle_language','fast_model','detailed_model',
  'more_detections','focus_assist_on','help','available_functions',
  'current_settings','stop_voice_control','start_voice_control',
  'speech_output_on','speech_output_off'
] as const;
export type CommandAction = typeof COMMAND_ACTIONS[number];

export const ALL_COMMAND_PHRASES = [
 {en:'Open / start camera',ur:'کیمرہ کھولو'},
 {en:'Close / stop camera',ur:'کیمرہ بند کرو'},
 {en:'Front / back camera',ur:'سامنے / پیچھے والا کیمرہ'},
 {en:'What is in front of me?',ur:'سامنے کیا ہے؟'},
 {en:'Read the text / read this',ur:'یہ پڑھو'},
 {en:'Open QR scanner / scan barcode',ur:'کیو آر اسکین کرو'},
 {en:'Close scanner',ur:'اسکینر بند کرو'},
 {en:'Open places / settings / home',ur:'جگہیں / سیٹنگز / گھر کھولو'},
 {en:'Turn on / off automatic analysis',ur:'خودکار شناخت چالو / بند'},
 {en:'Turn on / off descriptions',ur:'بیان چالو / بند'},
 {en:'Speak Urdu / switch to English',ur:'اردو بولو / انگریزی بولو'},
 {en:'Dark / light / automatic theme',ur:'ڈارک / لائٹ / آٹو تھیم'},
 {en:'Zoom in / zoom out',ur:'زوم بڑھاؤ / کم کرو'},
 {en:'Stop listening / disable voice control',ur:'سننا بند کرو'},
 {en:'Enable / disable speech output',ur:'آواز بند / چالو'},
 {en:'Help / available commands',ur:'مدد / اختیارات بتاؤ'}
] satisfies {en:string;ur:string}[];

const normalize = (input: string) => input
 .toLocaleLowerCase()
 .normalize('NFKC')
 .replace(/[؟?!،,.;:"'()]/g,' ')
 .replace(/\s+/g,' ')
 .trim();
const has = (s:string, aliases:readonly string[]) =>
 aliases.some(p=>s.includes(normalize(p)));
const haveNoun = (s:string, keywords:readonly string[]) => has(s,keywords);
const onVerbs = ['open','start','enable','activate','launch','show','turn on','switch on','begin','کھولو','کھول','چالو','آن','شروع','چلاؤ','چلائیں','چلاؤ'];
const offVerbs = ['close','stop','disable','deactivate','turn off','switch off','shut','بند','روکو','روک','آف'];
const intent = (s:string, nouns:readonly string[],verbs:readonly string[]) =>
 haveNoun(s,nouns)&&has(s,verbs);

// Ordered from specific controls to generic commands to avoid accidental matches.
export function parseVoiceCommand(text:string,_lang:Language):VoiceCommandResult {
 const s=normalize(text);
 const output=(action:string,matched=true):VoiceCommandResult=>({action,rawText:text,matched});
 if(!s)return output('noop',false);
 const urdu=['urdu','اردو'], english=['english','انگریزی','انگلش'];
 const changeLanguage=['speak','switch','change','set','language','talk','use','بولو','بولیں','بدلو','کر دو','منتخب','بات','زبان'];
 if(intent(s,urdu,changeLanguage))return output('speak_urdu');
 if(intent(s,english,changeLanguage))return output('speak_english');
 if(has(s,['switch language','change language','زبان بدلو','زبان تبدیل کرو']))return output('toggle_language');

 const voiceNoun=['voice control','voice assistant','listening','microphone','hands free','handsfree','مائیک','آواز سے حکم','سننا','وائس کنٹرول'];
 if(intent(s,voiceNoun,offVerbs)||has(s,['stop listening','stop voice','be quiet','خاموش ہو جاؤ','سننا بند کرو']))return output('stop_voice_control');
 if(intent(s,voiceNoun,onVerbs))return output('start_voice_control');

 const outputNoun=['speech output','spoken feedback','talking','narration voice','بولنا','بول کر','آواز میں جواب'];
 if(intent(s,outputNoun,offVerbs))return output('speech_output_off');
 if(intent(s,outputNoun,onVerbs))return output('speech_output_on');

 const camera=['camera','کیمرہ','کیمرا'];
 const qr=['qr','barcode','bar code','scanner','کیو آر','بارکوڈ','اسکینر'];
 if(intent(s,qr,offVerbs))return output('close_scanner');
 if(intent(s,qr,['scan','read','open','start','show','switch','go to','کھولو','اسکین','چلاؤ','دکھاؤ']))return output('scan_barcode');

 if(intent(s,camera,offVerbs))return output('stop_camera');
 if(intent(s,['front camera','selfie camera','سامنے والا کیمرہ','فرنٹ کیمرہ','سامنے کیمرہ'],['use','switch','flip','open','select','turn','start','enable','والا','سامنے','فرنٹ'])||has(s,['front camera','selfie camera','فرنٹ کیمرہ','سامنے والا کیمرہ']))return output('front_camera');
 if(has(s,['back camera','rear camera','main camera','بیک کیمرہ','پیچھے والا کیمرہ']))return output('back_camera');
 if(has(s,['flip camera','switch camera','rotate camera','کیمرہ پلٹو','کیمرہ پلٹ','کیمرہ تبدیل']))return output('flip_camera');

 if(has(s,['read this','read the text','read text','read sign','read the page','what does it say','یہ پڑھو','متن پڑھو','لکھا پڑھو','کیمرے سے پڑھو','تصویر پڑھو']))return output('read_this');
 if(has(s,['reading mode','text mode','read mode','پڑھنے والا موڈ','پڑھنے کا موڈ','ریڈنگ موڈ']))return output('reading_mode');
 if(has(s,['look mode','object mode','object detection mode','detect objects mode','شناخت والا موڈ']))return output('look_mode');
 if(has(s,["what is in front","what's in front","what's ahead",'describe my surroundings','describe the scene','what can you see','tell me what you see','look around','what is around me','سامنے کیا ہے','سامنے کیا رکھا ہے','آس پاس کیا ہے','اردگرد کیا ہے','کیا نظر آرہا']))return output('what_is_in_front');
 if(has(s,['analyze now','analyse now','capture','take a picture','identify objects','detect objects','take photo','تصویر کھینچو','چیزوں کی شناخت کرو','پہچانو','کیا ہے یہ']))return output('capture');
 if(intent(s,camera,onVerbs)||has(s,['camera on','vision on','open vision','start vision','ویژن چالو','ویژن کھولو']))return output('start_camera');

 if(has(s,['zoom in','increase zoom','زوم بڑھاؤ','زوم زیادہ']))return output('zoom_in');
 if(has(s,['zoom out','decrease zoom','زوم کم کرو','زوم گھٹاؤ']))return output('zoom_out');

 const auto=['automatic detection','automatic scanning','auto scan','auto detection','auto analyze','auto analyse','خودکار شناخت','آٹو اسکین','مسلسل شناخت'];
 if(intent(s,auto,offVerbs))return output('auto_scan_off');
 if(intent(s,auto,onVerbs))return output('auto_scan_on');
 if(has(s,['pause descriptions','stop descriptions','turn off descriptions','disable narration','stop narrating','be silent','stop describing','بیان بند','بتانا بند کرو','تفصیل بند']))return output('pause_descriptions');
 if(has(s,['resume descriptions','describe continuously','start descriptions','turn on descriptions','describe automatically','turn on narration','بیان چالو','مسلسل بتاؤ','تفصیل شروع']))return output('describe_continuously');

 if(has(s,['dark theme','dark mode','night mode','ڈارک تھیم','گہرا تھیم','رات والا تھیم']))return output('dark_theme');
 if(has(s,['light theme','light mode','white theme','day mode','لائٹ تھیم','سفید تھیم']))return output('light_theme');
 if(has(s,['auto theme','automatic theme','system theme','آٹو تھیم','خودکار تھیم']))return output('auto_theme');
 if(has(s,['switch theme','change theme','toggle theme','تھیم بدلو','تھیم تبدیل کرو']))return output('toggle_theme');

 if(has(s,['fast model','تیز ماڈل']))return output('fast_model');
 if(has(s,['detailed model','better model','بہتر ماڈل']))return output('detailed_model');
 if(has(s,['more detections','زیادہ شناخت','زیادہ چیزیں']))return output('more_detections');
 if(has(s,['focus assist','فوکس اسسٹ','چھوٹی چیزیں تلاش']))return output('focus_assist_on');

 if(intent(s,['places','checkpoints','locations','جگہیں','چیک پوائنٹس','مقامات','راستے'],onVerbs.concat(['go to','switch to','navigate to','جاؤ','دکھاؤ','کھول دو'])))return output('open_places');
 if(intent(s,['settings','preferences','سیٹنگز','ترتیبات'],onVerbs.concat(['go to','switch to','دکھاؤ','جاؤ'])))return output('open_settings');
 if(intent(s,['home','main screen','گھر','ہوم'],onVerbs.concat(['go to','switch to','دکھاؤ','جاؤ'])))return output('open_home');
 if(intent(s,['voice screen','voice tab','assistant screen','وائس ٹیب','آواز والا صفحہ'],onVerbs.concat(['go to','switch to','جاؤ'])))return output('open_voice');
 if(has(s,['current settings','what settings','موجودہ ترتیبات']))return output('current_settings');
 if(has(s,['available functions','voice commands','list commands','what can i say','اختیارات بتاؤ','حکم بتاؤ']))return output('available_functions');
 if(has(s,['help','مدد','ہیلپ']))return output('help');
 return output('unrecognized',false);
}

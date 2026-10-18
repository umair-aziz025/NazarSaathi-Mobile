import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVoiceCommand } from '../lib/voiceCommands.ts';

function action(s) {return parseVoiceCommand(s, 'en').action;}
const cases=[
  ['open camera','start_camera'],['start camera','start_camera'],['turn on camera','start_camera'],
  ['enable camera','start_camera'],['کیمرہ کھولو','start_camera'],['کیمرہ چلاؤ','start_camera'],
  ['close camera','stop_camera'],['stop camera','stop_camera'],['turn off camera','stop_camera'],
  ['کیمرہ بند کرو','stop_camera'],['front camera','front_camera'],['switch to front camera','front_camera'],
  ['rear camera','back_camera'],['back camera','back_camera'],['پیچھے والا کیمرہ','back_camera'],
  ['flip camera','flip_camera'],['کیمرہ پلٹ','flip_camera'],
  ["what's in front of me?",'what_is_in_front'],['describe my surroundings','what_is_in_front'],
  ['سامنے کیا ہے؟','what_is_in_front'],['read this','read_this'],['read the text','read_this'],
  ['یہ پڑھو','read_this'],['scan QR','scan_barcode'],['open QR scanner','scan_barcode'],
  ['scan barcode','scan_barcode'],['کیو آر اسکین کرو','scan_barcode'],
  ['close scanner','close_scanner'],['اسکینر بند کرو','close_scanner'],
  ['open places','open_places'],['show checkpoints','open_places'],['open settings','open_settings'],
  ['سیٹنگز کھولو','open_settings'],['open home','open_home'],
  ['switch to urdu','speak_urdu'],['speak urdu','speak_urdu'],['اردو بولو','speak_urdu'],
  ['switch to english','speak_english'],['انگریزی بولو','speak_english'],
  ['dark theme','dark_theme'],['light theme','light_theme'],['auto theme','auto_theme'],
  ['switch theme','toggle_theme'],['switch language','toggle_language'],
  ['zoom in','zoom_in'],['zoom out','zoom_out'],['زوم بڑھاؤ','zoom_in'],
  ['enable auto scan','auto_scan_on'],['disable auto scan','auto_scan_off'],
  ['turn off descriptions','pause_descriptions'],['turn on descriptions','describe_continuously'],
  ['stop listening','stop_voice_control'],['سننا بند کرو','stop_voice_control'],
  ['stop voice control','stop_voice_control'],
];
for(const [spoken,expected] of cases){
 test(\`voice alias: \${spoken}\`,()=>assert.equal(action(spoken),expected));
}
test('repeating a command remains a valid intent (event IDs handle dedup)',()=>{
 assert.equal(action("what's in front of me"),'what_is_in_front');
 assert.equal(action("what's in front of me"),'what_is_in_front');
});
test('unknown phrases do not trigger features',()=>{
 assert.equal(action('the sky looks cloudy'),'unrecognized');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { fitDetectionBox, sceneSignature, shouldAnnounceScene } from '../lib/visionGeometry.ts';
import { parseVoiceCommand } from '../lib/voiceCommands.ts';

test('Aspect-fill: 4:3 image cropped to portrait preview',()=>{
 const box=fitDetectionBox({x:100,y:200,width:300,height:400},{width:800,height:600},{width:300,height:600});
 assert.deepEqual(box,{left:0,top:200,width:150,height:400});
});
test('Front camera mirrors the image coordinates',()=>{
 const box=fitDetectionBox({x:50,y:50,width:100,height:100},{width:400,height:400},{width:400,height:400},true);
 assert.deepEqual(box,{left:250,top:50,width:100,height:100});
});
test('Boxes clipped on all edges',()=>{
 const box=fitDetectionBox({x:0,y:0,width:50,height:50},{width:100,height:100},{width:200,height:100});
 assert.deepEqual(box,{left:0,top:0,width:100,height:50});
});
test('Invalid image geometry is discarded',()=>assert.equal(fitDetectionBox({x:0,y:0,width:10,height:10},{width:0,height:100},{width:100,height:100}),null));
test('Unclassified predictions are not announced as categories',()=>{
 assert.equal(sceneSignature([{id:1,label:'Unclassified object',confidence:0,x:0,y:0,width:20,height:20,hasClass:false}]),'unclassified');
});
test('Narration is throttled',()=>{
 assert.equal(shouldAnnounceScene('food','',1000,0),true);
 assert.equal(shouldAnnounceScene('food','food',5000,1000),false);
 assert.equal(shouldAnnounceScene('plant','food',11000,1000),true);
});
for(const [phrase,action] of [
 ['enable vision','enable_vision'],['start vision','enable_vision'],
 ['start reading','start_reading'],['پڑھنے کا موڈ','reading_mode'],
 ['شناخت والا موڈ','look_mode'],['read this','read_this'],
 ['capture and analyze','capture'],['انگریزی بولو','speak_english'],
 ['اردو بولو','speak_urdu'],['کیمرہ بند کرو','stop_camera'],
 ['مسلسل بتاؤ','describe_continuously']
]){
 test('Command: '+phrase,()=>{
  const result=parseVoiceCommand(phrase,'en');
  assert.equal(result.action,action);
  assert.equal(result.matched,true);
 });
}

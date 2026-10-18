import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import { AppState, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppSettings } from './useAppSettings';
import { useSpeechRecognition } from './useSpeechRecognition';
import { requestNativeMicrophone } from '../lib/nativeVision';
import { parseVoiceCommand, type CommandAction } from '../lib/voiceCommands';
import { logUsage } from '../lib/supabase';
import type { Language } from '../lib/types';

type LogEntry = {text:string;action:string;matched:boolean;time:number};
type VoiceAssistant = {
  running:boolean;listening:boolean;supported:boolean;error:string|null;
  transcript:string;history:LogEntry[];
  start:()=>Promise<void>;stop:()=>void;
  dispatchCommand:(action:string,raw:string)=>void;
  submitText:(text:string)=>void;
};
const Context=createContext<VoiceAssistant|null>(null);
export function useVoiceAssistant():VoiceAssistant {
 const v=useContext(Context);
 if(!v)throw Error('VoiceAssistantProvider missing');
 return v;
}

export function VoiceAssistantProvider({children}:{children:React.ReactNode}){
 const router=useRouter();
 const {settings,loaded,update,speaking,speak,stopSpeaking,announceLocalized,systemDark}=useAppSettings();
 const sr=useSpeechRecognition(settings.language,speaking);
 const [history,setHistory]=useState<LogEntry[]>([]);
 const [foreground,setForeground]=useState(AppState.currentState!=='background');
 const settingsRef=useRef(settings);settingsRef.current=settings;
 const speechRef=useRef(speaking);speechRef.current=speaking;
 const foregroundRef=useRef(foreground);foregroundRef.current=foreground;
 const enabled=loaded&&settings.voiceControlEnabled&&foreground;
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const actionCount=useRef(0);
 const lastResult=useRef(0);
 const previous=useRef({action:'',at:0});
 const errors=useRef(0);
 const clear=useCallback(()=>{
   if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}
 },[]);
 const navigate=useCallback((screen:'vision'|'checkpoints'|'settings'|'index'|'voice',command?:string)=>{
   const token=String(++actionCount.current);
   if(screen==='vision'){
     router.navigate({pathname:'/(tabs)/vision',params:{command:command||'start',request:token}});
   }else if(screen==='checkpoints'){
     router.navigate({pathname:'/(tabs)/checkpoints',params:command?{scan:command==='scan'?token:'close-'+token}:{}});
   }else if(screen==='settings')router.navigate('/(tabs)/settings');
   else if(screen==='index')router.navigate('/(tabs)');
   else router.navigate('/(tabs)/voice');
 },[router]);
 const dispatchCommand=useCallback((action:string,raw:string)=>{
   const s=settingsRef.current;
   const say=(en:string,ur:string)=>announceLocalized(en,ur);
   // Keep spoken confirmations brief; ASR pauses until TTS finishes.
   switch(action as CommandAction){
     case 'start_camera':
       update({autoScanEnabled:true,visionMode:'look',narrationEnabled:true});
       navigate('vision','start');
       say('Opening camera. I will describe possible objects as they are detected.','کیمرہ کھل رہا ہے۔ ممکنہ چیزوں کی شناخت بتاؤں گا۔');
       break;
     case 'stop_camera':navigate('vision','stop');say('Camera stopped.','کیمرہ بند ہے۔');break;
     case 'what_is_in_front':case 'capture':
       update({visionMode:'look',narrationEnabled:true,autoScanEnabled:true});
       navigate('vision','analyze');
       say('Checking the scene.','منظر دیکھ رہا ہوں۔');
       break;
     case 'read_this':
       update({visionMode:'reading'});
       navigate('vision','read');say('Reading English text in the camera.','کیمرے میں انگریزی متن پڑھ رہا ہوں۔');break;
     case 'reading_mode': update({visionMode:'reading'});navigate('vision','reading');break;
     case 'look_mode': update({visionMode:'look'});navigate('vision','look');break;
     case 'front_camera': update({cameraFacing:'front'});navigate('vision','start');say('Front camera.','سامنے والا کیمرہ۔');break;
     case 'back_camera': update({cameraFacing:'back'});navigate('vision','start');say('Back camera.','پیچھے والا کیمرہ۔');break;
     case 'flip_camera':update({cameraFacing:s.cameraFacing==='back'?'front':'back'});navigate('vision','start');say('Camera switched.','کیمرہ تبدیل ہو گیا۔');break;
     case 'scan_barcode':navigate('checkpoints','scan');say('QR scanner is opening.','کیو آر اسکینر کھل رہا ہے۔');break;
     case 'close_scanner':navigate('checkpoints','close');say('Scanner closed.','اسکینر بند ہے۔');break;
     case 'open_places':navigate('checkpoints');say('Places opened. Checkpoints are demonstration data.','جگہیں کھل گئی ہیں۔ چیک پوائنٹ نمائشی ہیں۔');break;
     case 'open_settings':navigate('settings');say('Settings opened.','سیٹنگز کھل گئیں۔');break;
     case 'open_home':navigate('index');say('Home opened.','ہوم کھل گیا۔');break;
     case 'open_voice':navigate('voice');say('Voice controls open.','آواز کے احکام کھل گئے۔');break;
     case 'zoom_in':update({zoom:Math.min(3,s.zoom+.5)});say('Zoom increased.','زوم بڑھ گیا۔');break;
     case 'zoom_out':update({zoom:Math.max(1,s.zoom-.5)});say('Zoom decreased.','زوم کم ہو گیا۔');break;
     case 'auto_scan_on':update({autoScanEnabled:true});say('Automatic scene checks enabled.','خودکار شناخت چالو۔');break;
     case 'auto_scan_off':update({autoScanEnabled:false});say('Automatic scene checks paused.','خودکار شناخت بند۔');break;
     case 'describe_continuously':update({narrationEnabled:true,autoScanEnabled:true});say('Automatic descriptions enabled.','خودکار بیان چالو۔');break;
     case 'pause_descriptions':update({narrationEnabled:false});say('Descriptions paused.','بیان بند۔');break;
     case 'speak_urdu':update({language:'ur'});say('Urdu selected.','اب اردو میں بات کریں گے۔');break;
     case 'speak_english':update({language:'en'});say('English selected.','انگریزی منتخب ہو گئی۔');break;
     case 'dark_theme':update({theme:'dark'});say('Dark theme.','گہرا تھیم۔');break;
     case 'light_theme':update({theme:'light'});say('Light theme.','سفید تھیم۔');break;
     case 'auto_theme':update({theme:'system'});say('System theme.','فون کا تھیم۔');break;
     case 'toggle_theme':update({theme:s.theme==='dark'?'light':'dark'});say('Theme changed.','تھیم تبدیل ہوا۔');break;
     case 'toggle_language':update({language:s.language==='en'?'ur':'en'});say('Language changed.','زبان تبدیل ہوئی۔');break;
     case 'fast_model':update({modelSpeed:'fast'});say('Fast processing preference selected.','تیز موڈ منتخب۔');break;
     case 'detailed_model':update({modelSpeed:'detailed'});say('Detailed preference selected.','تفصیلی موڈ منتخب۔');break;
     case 'more_detections':update({density:'more'});say('More detections preference saved.','زیادہ شناخت منتخب۔');break;
     case 'focus_assist_on':update({density:'focus'});say('Focus assist preference saved.','فوکس اسسٹ منتخب۔');break;
     case 'current_settings':say(
       'Language '+s.language+'. Auto scan '+(s.autoScanEnabled?'on':'off')+'. Spoken descriptions '+(s.narrationEnabled?'on':'off')+'.',
       'زبان '+(s.language==='ur'?'اردو':'انگریزی')+'، خودکار شناخت '+(s.autoScanEnabled?'چالو':'بند')+'۔'
     );break;
     case 'speech_output_off':update({spokenFeedbackEnabled:false});stopSpeaking();break;
     case 'speech_output_on':update({spokenFeedbackEnabled:true});say('Spoken feedback enabled.','آواز سے جواب چالو۔');break;
     case 'stop_voice_control':
       update({voiceControlEnabled:false});clear();sr.stop();
       say('Voice control stopped.','آواز سے کنٹرول بند۔');break;
     case 'start_voice_control':
       update({voiceControlEnabled:true});say('Hands-free voice commands enabled while the app is open.','آواز سے احکام شروع۔');break;
     case 'help':case 'available_functions':say(
       'Say open camera, close camera, front camera, back camera, describe surroundings, read text, scan QR, open settings, switch to Urdu, dark theme, or stop listening.',
       'کہیں کیمرہ کھولو، کیمرہ بند کرو، سامنے کیا ہے، متن پڑھو، کیو آر اسکین کرو، سیٹنگز کھولو، اردو بولو، یا سننا بند کرو۔'
     );break;
     case 'unrecognized':say('Command not understood. Say help for examples.','حکم سمجھ نہیں آیا۔ مدد کہیں۔');break;
     default:break;
   }
 },[announceLocalized,clear,navigate,sr.stop,stopSpeaking,update]);

 const dispatchRef=useRef(dispatchCommand);dispatchRef.current=dispatchCommand;
 useEffect(()=>{
   if(!sr.resultId||sr.resultId===lastResult.current||!enabled||!sr.transcript)return;
   lastResult.current=sr.resultId;
   const result=parseVoiceCommand(sr.transcript,settingsRef.current.language);
   const now=Date.now();
   if(result.matched&&result.action===previous.current.action&&now-previous.current.at<2500)return;
   previous.current={action:result.action,at:now};
   errors.current=0;
   setHistory(h=>[{text:sr.transcript,action:result.action,matched:result.matched,time:now},...h].slice(0,12));
   void logUsage('voice_command',settingsRef.current.language,result.action);
   dispatchRef.current(result.action,result.rawText);
 },[sr.resultId,sr.transcript,enabled]);
 useEffect(()=>{
   const listener=AppState.addEventListener('change',state=>setForeground(state==='active'));
   return ()=>listener.remove();
 },[]);
 // A single microphone owner app-wide. It stops on background/TTS and resumes
 // only after the spoken reply ends, with a cooldown so it cannot hear itself.
 useEffect(()=>{
   clear();
   if(!enabled){sr.stop();return;}
   if(speaking){sr.stop();return;}
   if(sr.listening)return;
   if(sr.error){
     errors.current+=1;
     if(errors.current>=5){
       update({voiceControlEnabled:false});
       announceLocalized('Voice recognition stopped after repeated Android speech-service errors. Please check microphone permissions and your speech service in Settings.', 'آواز کی شناخت بار بار ناکام ہوئی۔ مائیک کی اجازت اور فون کی آواز کی سروس چیک کریں۔');
       return;
     }
   }
   const delay=sr.error?Math.min(6000,1000*errors.current):1000;
   timer.current=setTimeout(()=>{
     timer.current=null;
     if(foregroundRef.current&&!speechRef.current&&settingsRef.current.voiceControlEnabled)
       void sr.start();
   },delay);
   return clear;
 },[enabled,speaking,sr.listening,sr.resultId,sr.error,clear,sr.start,sr.stop,update,announceLocalized]);

 const start=useCallback(async()=>{
   const granted=Platform.OS==='android'?await requestNativeMicrophone():true;
   if(!granted){return;}
   errors.current=0;
   update({voiceControlEnabled:true});
 },[update]);
 const stop=useCallback(()=>{
   update({voiceControlEnabled:false});clear();sr.stop();
 },[update,clear,sr.stop]);
 const submitText=useCallback((text:string)=>{
   const result=parseVoiceCommand(text,settingsRef.current.language);
   setHistory(h=>[{text,action:result.action,matched:result.matched,time:Date.now()},...h].slice(0,12));
   dispatchRef.current(result.action,result.rawText);
 },[]);
 const value=useMemo<VoiceAssistant>(()=>({
   running:enabled,listening:sr.listening,supported:sr.supported,
   error:sr.error,transcript:sr.transcript,history,start,stop,dispatchCommand,submitText
 }),[enabled,sr.listening,sr.supported,sr.error,sr.transcript,history,start,stop,dispatchCommand,submitText]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}

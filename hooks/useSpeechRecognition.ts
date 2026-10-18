import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { Language } from '../lib/types';
import { nativeVision, nativeVisionAvailable, requestNativeMicrophone } from '../lib/nativeVision';

type SR = {
 start():void;stop():void;abort():void;
 onresult:((e:any)=>void)|null;onerror:((e:any)=>void)|null;onend:(()=>void)|null;
 onstart:(()=>void)|null;lang:string;continuous:boolean;interimResults:boolean;maxAlternatives:number;
};
export type SpeechState = {supported:boolean;listening:boolean;transcript:string;error:string|null};

/** Supports native Android recognition and Web Speech API. iOS native remains pending. */
export function useSpeechRecognition(lang:Language, isSpeaking=false){
 const [state,setState]=useState<SpeechState>({supported:false,listening:false,transcript:'',error:null});
 const active=useRef(false);
 const rec=useRef<SR|null>(null);
 const currentLang=useRef(lang);
 const speakingRef=useRef(isSpeaking);
 const restartTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const failures=useRef(0);
 const mounted=useRef(true);
 currentLang.current=lang;speakingRef.current=isSpeaking;

 const clearRestart=useCallback(()=>{
  if(restartTimer.current){clearTimeout(restartTimer.current);restartTimer.current=null;}
 },[]);
 const launch=useCallback(()=>{
  if(!active.current||speakingRef.current)return;
  try {
   if(Platform.OS==='android'&&nativeVisionAvailable&&nativeVision?.speechAvailable()){
    nativeVision.startListening(currentLang.current==='ur'?'ur-PK':'en-US');
   }else if(Platform.OS==='web'){
    const w=window as any;
    const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Ctor)throw Error('Web speech recognition unavailable');
    rec.current?.abort();
    const r:SR=new Ctor();
    r.lang=currentLang.current==='ur'?'ur-PK':'en-US';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
    r.onstart=()=>setState(s=>({...s,listening:true,error:null}));
    r.onresult=(e:any)=>{const transcript=String(e.results?.[0]?.[0]?.transcript||'');
      if(transcript){failures.current=0;setState(s=>({...s,transcript}));}};
    r.onerror=(e:any)=>setState(s=>({...s,error:String(e.error||'Speech error')}));
    r.onend=()=>{setState(s=>({...s,listening:false}));if(active.current&&!speakingRef.current&&failures.current++<8)
      restartTimer.current=setTimeout(launch,900);};
    rec.current=r;r.start();
   }
  }catch(e){setState(s=>({...s,listening:false,error:String(e)}));}
 },[]);
 useEffect(()=>{
  mounted.current=true;
  const ok=Platform.OS==='android'?!!nativeVisionAvailable&&!!nativeVision?.speechAvailable():
   Platform.OS==='web'?!!((window as any).SpeechRecognition||(window as any).webkitSpeechRecognition):false;
  setState(s=>({...s,supported:ok}));
  if(Platform.OS!=='android'||!nativeVision)return;
  const a=nativeVision.addListener?.('onSpeechStart',()=>{failures.current=0;setState(s=>({...s,listening:true,error:null}));});
  const b=nativeVision.addListener?.('onSpeechResult',(e:{text?:string})=>{
   if(!active.current||!e.text)return;
   failures.current=0;setState(s=>({...s,transcript:e.text||''}));
  });
  const c=nativeVision.addListener?.('onSpeechEnd',()=>{
   setState(s=>({...s,listening:false}));
   if(active.current&&!speakingRef.current&&failures.current++<8){
    clearRestart();restartTimer.current=setTimeout(launch,1100);
   }
  });
  const d=nativeVision.addListener?.('onSpeechError',(e:{error?:string})=>{
   setState(s=>({...s,listening:false,error:String(e.error||'Recognition error')}));
  });
  return ()=>{
   mounted.current=false;active.current=false;clearRestart();
   a?.remove();b?.remove();c?.remove();d?.remove();
   nativeVision.abortListening();
  };
 },[launch,clearRestart]);

 useEffect(()=>{
  if(!active.current)return;
  if(isSpeaking){
   clearRestart();
   if(Platform.OS==='android')nativeVision?.abortListening();
   else rec.current?.abort();
   setState(s=>({...s,listening:false}));
  }else{
   clearRestart();restartTimer.current=setTimeout(launch,850);
  }
 },[isSpeaking,launch,clearRestart]);
 useEffect(()=>{
  if(active.current&&!speakingRef.current){
   clearRestart();
   if(Platform.OS==='android')nativeVision?.abortListening();else rec.current?.abort();
   restartTimer.current=setTimeout(launch,850);
  }
 },[lang,launch,clearRestart]);

 const start=useCallback(async()=>{
  if(active.current)return;
  if(Platform.OS==='android'&&!await requestNativeMicrophone()){
   setState(s=>({...s,error:'Microphone permission denied. Use system settings to enable it.'}));return;
  }
  active.current=true;failures.current=0;setState(s=>({...s,error:null}));
  launch();
 },[launch]);
 const stop=useCallback(()=>{
  active.current=false;clearRestart();
  if(Platform.OS==='android')nativeVision?.abortListening();
  else rec.current?.abort();
  setState(s=>({...s,listening:false}));
 },[clearRestart]);
 const clearTranscript=useCallback(()=>setState(s=>({...s,transcript:''})),[]);
 return {...state,start,stop,clearTranscript};
}

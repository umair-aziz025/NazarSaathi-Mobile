import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import type { CameraView } from 'expo-camera';
import { nativeVision, nativeVisionAvailable, type DetectionFrame } from '../lib/nativeVision';
import {sceneSignature,shouldAnnounceScene} from '../lib/visionGeometry';
import type { Language } from '../lib/types';

export type VisionStatus='unsupported'|'stopped'|'loading'|'scanning'|'detected'|'no-result'|'error';

type Config={
 camera:React.RefObject<CameraView|null>;
 active:boolean;
 ready:boolean;
 facing:'front'|'back';
 language:Language;
 reading:boolean;
 narration:boolean;
 speaking:boolean;
 announce:(en:string,ur:string)=>void;
};
const labelsUr:Record<string,string>={
 Food:'خوراک',Plant:'پودا',Place:'جگہ','Home good':'گھریلو چیز',
 'Fashion good':'لباس یا فیشن کی چیز','Unclassified object':'غیر شناخت شدہ چیز'
};
export function useLiveVision({
 camera,active,ready,facing,language,reading,narration,speaking,announce
}:Config){
 const [frame,setFrame]=useState<DetectionFrame|null>(null);
 const [status,setStatus]=useState<VisionStatus>(nativeVisionAvailable?'stopped':'unsupported');
 const [error,setError]=useState('');
 const [lastRead,setLastRead]=useState('');
 const [samples,setSamples]=useState(0);
 const busy=useRef(false);
 const foreground=useRef(true);
 const alive=useRef(true);
 const lastSpoken=useRef(0),lastSignature=useRef('');
 const current=useRef({active,ready,reading,narration,speaking,announce,language,facing});
 current.current={active,ready,reading,narration,speaking,announce,language,facing};

 const takeSample=useCallback(async(shouldRead=false)=>{
  if(busy.current||!nativeVision||!nativeVisionAvailable||!current.current.active||
     !current.current.ready||!foreground.current||!camera.current)return;
  busy.current=true;
  let uri:string|null=null;
  try{
   setStatus('scanning');
   const picture=await camera.current.takePictureAsync({quality:.55,skipProcessing:false,shutterSound:false});
   if(!picture?.uri)throw Error('Camera did not return an image');
   uri=picture.uri;
   if(shouldRead){
    const output=await nativeVision.recognizeText(uri);
    const result=output.text.trim();
    setLastRead(result);
    current.current.announce(result?'Text detected: '+result:'No readable English text found.',
      result?'متن: '+result:'انگریزی متن واضح نہیں ملا۔');
   }else{
    const result=await nativeVision.detect(uri);
    setFrame(result);setSamples(n=>n+1);
    const classified=result.objects.filter(o=>o.hasClass&&o.confidence>=.45);
    setStatus(classified.length?'detected':'no-result');
    const signature=sceneSignature(classified);
    const now=Date.now();
    if(classified.length && current.current.narration && !current.current.speaking &&
       shouldAnnounceScene(signature,lastSignature.current,now,lastSpoken.current)){
      lastSignature.current=signature;lastSpoken.current=now;
      const unique=Array.from(new Set(classified.map(x=>x.label))).slice(0,3);
      current.current.announce(
       'Possible categories in view: '+unique.join(', ')+'.',
       'ممکنہ چیزیں: '+unique.map(x=>labelsUr[x]||x).join('، ')+'۔'
      );
    }
   }
   setError('');
  }catch(e){
   const message=e instanceof Error?e.message:String(e);
   setError(message);setStatus('error');
  }finally{
   if(uri&&nativeVision)nativeVision.removeTemporaryPhoto(uri).catch(()=>{});
   busy.current=false;
  }
 },[camera]);
 useEffect(()=>{
  const subscription=AppState.addEventListener('change',s=>{foreground.current=s==='active';});
  return ()=>subscription.remove();
 },[]);
 useEffect(()=>{
  alive.current=true;
  if(!active){setFrame(null);setStatus(nativeVisionAvailable?'stopped':'unsupported');return;}
  if(!nativeVisionAvailable){setStatus('unsupported');return;}
  let disposed=false;
  let timer:ReturnType<typeof setTimeout>|null=null;
  const scan=async()=>{
   if(disposed)return;
   if(current.current.ready&&foreground.current&&!current.current.reading)
    await takeSample(false);
   if(!disposed)timer=setTimeout(scan,1800);
  };
  timer=setTimeout(scan,650);
  return ()=>{
   disposed=true;
   if(timer)clearTimeout(timer);
   setStatus(nativeVisionAvailable?'stopped':'unsupported');
  };
 },[active,reading,ready,takeSample,facing]);
 return {frame,status,error,lastRead,samples,takeSample,available:nativeVisionAvailable};
}

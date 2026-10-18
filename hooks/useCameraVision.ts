import { useCallback, useState } from 'react';
import { DetectedObject, DetectionDensity, Language } from '../lib/types';

/**
 * Native detector integration boundary.
 *
 * The original Bolt prototype produced random object names based on the clock.
 * That is not visual recognition and is unsafe in an accessibility application.
 * Until a real on-device inference engine is attached, return no detections.
 * Never infer a safe path from an empty detection list.
 */
export function useCameraVision(lang:Language,density:DetectionDensity,narrationEnabled:boolean){
  const [active,setActive]=useState(false);
  const [tick]=useState(0);
  const start=useCallback(()=>setActive(true),[]);
  const stop=useCallback(()=>setActive(false),[]);
  const capture=useCallback(():DetectedObject[]=>[],[]);
  const newObjectsToAnnounce=useCallback(():DetectedObject[]=>[],[]);
  const labelInLang=useCallback((label:string)=>label,[]);
  return {active,objects:[] as DetectedObject[],signature:'',tick,start,stop,capture,newObjectsToAnnounce,labelInLang};
}

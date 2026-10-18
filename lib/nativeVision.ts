import { Platform, PermissionsAndroid } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

export type NativeBox = {
 id: number; label: string; confidence: number;
 x: number; y: number; width: number; height: number; hasClass: boolean;
};
export type DetectionFrame = {width:number;height:number;objects:NativeBox[]};
type NativeVision = {
 detect(uri:string): Promise<DetectionFrame>;
 recognizeText(uri:string): Promise<{text:string;width:number;height:number}>;
 removeTemporaryPhoto(uri:string):Promise<void>;
 speechAvailable():boolean;
 startListening(locale:string):void;
 stopListening():void;
 abortListening():void;
 addListener?(event:string,listener:(event:any)=>void):{remove():void};
};
/** Missing module is expected in Expo Go or on iOS until native implementation is added. */
let instance:NativeVision|null=null;
try{
 if(Platform.OS==='android')instance=requireOptionalNativeModule<NativeVision>('NazarVision');
}catch{instance=null;}
export const nativeVision=instance;
export const nativeVisionAvailable=Platform.OS==='android'&&!!instance;
export async function requestNativeMicrophone():Promise<boolean>{
 if(Platform.OS!=='android')return false;
 try{
  if(await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO))return true;
  const result=await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,{
   title:'NazarSaathi voice commands',
   message:'Allow microphone access so you can control the app by speaking in Urdu or English.',
   buttonPositive:'Allow',buttonNegative:'Not now'
  });
  return result===PermissionsAndroid.RESULTS.GRANTED;
 }catch{return false;}
}

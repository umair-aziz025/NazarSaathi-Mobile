import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Camera, CameraOff, FlipHorizontal, Mic, MicOff, ScanEye, ShieldAlert, Volume2, ZoomIn, ZoomOut, BookOpenText } from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { useLiveVision } from '@/hooks/useLiveVision';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { parseVoiceCommand } from '@/lib/voiceCommands';
import { fitDetectionBox } from '@/lib/visionGeometry';
import { nativeVisionAvailable } from '@/lib/nativeVision';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { haptic } from '@/lib/haptics';

export default function VisionScreen(){
 const {settings,update,announceLocalized,palette,speaking,stopSpeaking}=useAppSettings();
 const lang=useLang(),focused=useIsFocused(),params=useLocalSearchParams<{command?:string}>();
 const [permission,requestPermission]=useCameraPermissions();
 const [active,setActive]=useState(false),[ready,setReady]=useState(false);
 const [cameraError,setCameraError]=useState('');
 const [fullscreen,setFullscreen]=useState(false);
 const [dimensions,setDimensions]=useState({width:0,height:0});
 const [mode,setMode]=useState<'look'|'reading'>(settings.visionMode);
 const camera=useRef<CameraView|null>(null);
 const {width:screenWidth,height:screenHeight}=useWindowDimensions();
 const voice=useSpeechRecognition(lang,speaking);
 const running=active&&focused&&!!permission?.granted;
 const vision=useLiveVision({
  camera,active:running,ready,facing:settings.cameraFacing,language:lang,
  reading:mode==='reading',narration:settings.narrationEnabled,speaking,autoScan:settings.autoScanEnabled,announce:announceLocalized,
 });
 const start=useCallback(async()=>{
  try{
   const allowed=permission?.granted?permission:await requestPermission();
   if(!allowed?.granted){
    announceLocalized('Camera permission was denied. Enable it in system settings to use vision.','کیمرے کی اجازت نہیں ملی۔');
    return;
   }
   setCameraError('');setReady(false);setActive(true);setFullscreen(true);
   announceLocalized('Camera started. Objects are checked periodically. Results are only approximate and do not show whether a route is safe.',
    'کیمرہ شروع ہے۔ چیزوں کا وقفے وقفے سے جائزہ لیا جا رہا ہے۔ یہ محفوظ راستے کی ضمانت نہیں۔');
  }catch(e){announceLocalized('Unable to start the camera.','کیمرہ شروع نہیں ہو سکا۔');}
 },[permission,requestPermission,announceLocalized]);
 const stop=useCallback(()=>{
  setActive(false);setReady(false);setFullscreen(false);voice.stop();
  announceLocalized('Camera stopped.','کیمرہ بند کر دیا گیا ہے۔');
 },[announceLocalized,voice.stop]);
 const analyze=useCallback(async(read:boolean)=>{
  if(!running||!ready){announceLocalized('Start the camera and wait until the preview is ready.','پہلے کیمرہ شروع کریں۔');return;}
  if(read && lang==='ur')announceLocalized('Reading currently supports printed English text, not Urdu script.','اس وقت صرف انگریزی متن کی شناخت دستیاب ہے۔');
  await vision.takeSample(read);
 },[running,ready,vision.takeSample,announceLocalized,lang]);
 const flip=useCallback(()=>{
  update({cameraFacing:settings.cameraFacing==='back'?'front':'back'});
  setReady(false);announceLocalized('Camera switched.','کیمرہ تبدیل ہو گیا۔');
 },[update,settings.cameraFacing,announceLocalized]);
 const zoom=useCallback((delta:number)=>{
  update({zoom:Math.max(1,Math.min(3,settings.zoom+delta))});
 },[update,settings.zoom]);
 const handleCommand=useCallback((phrase:string)=>{
  const parsed=parseVoiceCommand(phrase,lang);
  switch(parsed.action){
   case 'enable_vision':case 'start_camera':void start();break;
   case 'stop_camera':stop();break;
   case 'flip_camera':flip();break;
   case 'front_camera':update({cameraFacing:'front'});setReady(false);break;
   case 'back_camera':update({cameraFacing:'back'});setReady(false);break;
   case 'zoom_in':zoom(.5);break;
   case 'zoom_out':zoom(-.5);break;
   case 'reading_mode':case 'start_reading':case 'read_this':case 'take_picture_read':
     setMode('reading');update({visionMode:'reading'});
     if(parsed.action==='read_this'||parsed.action==='take_picture_read')void analyze(true);
     break;
   case 'look_mode':setMode('look');update({visionMode:'look'});break;
   case 'next_mode':case 'previous_mode':
     setMode(m=>m==='look'?'reading':'look');break;
   case 'pause_descriptions':update({narrationEnabled:false});announceLocalized('Automatic descriptions paused.','مسلسل بیان بند کیا گیا۔');break;
   case 'describe_continuously':update({narrationEnabled:true});announceLocalized('Descriptions enabled.','مسلسل بیان شروع ہوا۔');break;
   case 'what_is_in_front':case 'capture':void analyze(false);break;
   case 'speak_urdu':update({language:'ur'});break;
   case 'speak_english':update({language:'en'});break;
   case 'light_theme':update({theme:'light'});break;
   case 'dark_theme':update({theme:'dark'});break;
   case 'help':case 'available_functions':
     announceLocalized('Try: start camera, capture and analyze, read this, zoom in, switch camera, speak Urdu, or stop descriptions.',
       'کہیں: کیمرہ چلاؤ، تصویر کھینچو، یہ پڑھو، زوم بڑھاؤ، اردو بولو، یا بیان بند کرو۔');break;
   default:announceLocalized('I did not understand that command. Say help for options.','میں یہ حکم نہیں سمجھا۔ مدد کہیں۔');
  }
 },[lang,start,stop,flip,zoom,update,analyze,announceLocalized]);
 const processedResult = useRef(0);
 useEffect(()=>{
  if(!focused||!voice.transcript||voice.resultId===processedResult.current)return;
  processedResult.current=voice.resultId;
  handleCommand(voice.transcript);
 },[voice.resultId,voice.transcript,focused,handleCommand]);
 const incoming=useRef('');
 useEffect(()=>{
  const c=typeof params.command==='string'?params.command:'';
  if(!c||c===incoming.current)return;
  incoming.current=c;
  if(c==='stop'){stop();return;}
  if(c==='read'||c==='reading'){setMode('reading');update({visionMode:'reading'});}
  else {setMode('look');update({visionMode:'look'});}
  void start();
 },[params.command,start,stop,update]);
 useEffect(()=>{if(!focused){voice.stop();}},[focused,voice.stop]);
 // A single spoken instruction from the Voice tab can launch camera + OCR.
 const handledAction=useRef('');
 useEffect(()=>{
  const cmd=typeof params.command==='string'?params.command:'';
  if(!cmd||handledAction.current===cmd||!ready||!running)return;
  if(cmd==='read'||cmd==='analyze'){
    handledAction.current=cmd;
    const timer=setTimeout(()=>{void vision.takeSample(cmd==='read');},1100);
    return ()=>clearTimeout(timer);
  }
 },[params.command,ready,running,vision.takeSample]);
 const boxes=vision.frame&&dimensions.width>0?vision.frame.objects
  .filter(o=>o.confidence>=.4||!o.hasClass)
  .map((o,i)=>({key:(o.id>=0?String(o.id):String(i)),label:o.label,
   conf:o.confidence,position:fitDetectionBox(o,vision.frame!,dimensions,settings.cameraFacing==='front')}))
  .filter(x=>x.position!==null):[];
 return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:palette.background}}>
  <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
   <View style={styles.head}>
    <View style={{flex:1}}>
     <Text style={[styles.kicker,{color:palette.primary}]}>01 / NATIVE CAMERA</Text>
     <Text style={[styles.heading,{color:palette.text}]}>{lang==='ur'?'لائیو ویژن':'Vision studio'}</Text>
     <Text style={{color:palette.textSecondary,fontSize:13}}>On-device, sampled scene recognition · Android</Text>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={voice.listening?'Stop voice commands':'Enable voice commands'}
     onPress={()=>{if(voice.listening)voice.stop();else void voice.start();}}
     style={[styles.mic,{backgroundColor:palette.primarySoft,borderColor:palette.border}]}>
     {voice.listening?<Mic color={palette.primary} size={23}/>:<MicOff color={palette.primary} size={23}/>}
    </Pressable>
   </View>
   <View style={styles.modes}>
    {(['look','reading'] as const).map(m=><Pressable key={m} accessibilityRole="tab" accessibilityState={{selected:mode===m}}
     onPress={()=>{setMode(m);update({visionMode:m});}} style={[styles.mode,
      {backgroundColor:mode===m?palette.primary:palette.surface,borderColor:mode===m?palette.primary:palette.border}]}>
     {m==='look'?<ScanEye color={mode===m?'#FFFFFF':palette.text} size={18}/>:<BookOpenText color={mode===m?'#FFFFFF':palette.text} size={18}/>}
     <Text style={{color:mode===m?'#FFFFFF':palette.text,fontFamily:'Jakarta-Bold',fontSize:13}}>{m==='look'?'Detect':'Read text'}</Text>
    </Pressable>)}
   </View>
   <View style={styles.actions}>
    {active?<Button palette={palette} onPress={stop} variant="ghost" style={{flex:1}} icon={<CameraOff color={palette.text} size={17}/>}>Stop camera</Button>
      :<Button palette={palette} onPress={()=>{void start();}} style={{flex:1}} icon={<Camera color="#FFFFFF" size={17}/>}>Start camera</Button>}
    <Button palette={palette} disabled={!running||!ready||!vision.available} style={{flex:1}}
      onPress={()=>{void analyze(mode==='reading');}} icon={<ScanEye color="#FFFFFF" size={17}/>}>
      {mode==='reading'?'Read this':'Analyze now'}
    </Button>
   </View>
   <View style={[styles.stage,{height:Math.max(265,Math.min(425,screenHeight*.47))}]}
    onLayout={e=>{const {width,height}=e.nativeEvent.layout;setDimensions(v=>v.width===width&&v.height===height?v:{width,height});}}>
    {running?<View style={[styles.empty,{backgroundColor:'#123F42'}]}>
      <Camera color="#C7FFE6" size={50}/>
      <Text style={styles.emptyTitle}>Camera active</Text>
      <Text style={styles.emptyBody}>Open the full-screen camera for a more reliable Android preview.</Text>
      <Button palette={palette} onPress={()=>setFullscreen(true)} style={{marginTop:15}}>Open live camera</Button>
    </View>:
      <LinearGradient colors={['#173B42','#101D2F','#0C1524']} style={styles.empty}>
        <ScanEye color="#A2F3D0" size={75} strokeWidth={1.2}/>
        <Text style={styles.emptyTitle}>Your eyes, reimagined.</Text>
        <Text style={styles.emptyBody}>Start the camera to identify broad object categories.</Text>
      </LinearGradient>}
    {running&&mode==='look'&&boxes.map(b=>b.position&&<View key={b.key} pointerEvents="none"
      style={[styles.box,{left:b.position.left,top:b.position.top,width:b.position.width,height:b.position.height}]}>
        <Text numberOfLines={1} style={styles.boxTitle}>{b.label} {b.conf>0?Math.round(b.conf*100)+'%':''}</Text>
      </View>)}
    <View pointerEvents="none" style={styles.liveBadge}><View style={{width:7,height:7,borderRadius:4,backgroundColor:running&&ready?'#9BFFD7':'#AFBBC4'}}/>
      <Text style={styles.liveText}>{running&&ready?'LIVE · '+vision.status.toUpperCase():'CAMERA STANDBY'}</Text></View>
    <View pointerEvents="none" style={styles.bottomBadge}><Text style={styles.bottomText}>
      {mode==='reading'?'ENGLISH TEXT READER':vision.available?'ML KIT · ON-DEVICE':'NATIVE MODEL REQUIRES ANDROID BUILD'}
    </Text></View>
   </View>
   <View style={styles.tools}>
    <Tool label="Flip" onPress={flip} palette={palette}><FlipHorizontal size={21} color={palette.primary}/></Tool>
    <Tool label="Zoom −" onPress={()=>zoom(-.5)} palette={palette}><ZoomOut size={21} color={palette.primary}/></Tool>
    <Tool label="Zoom +" onPress={()=>zoom(.5)} palette={palette}><ZoomIn size={21} color={palette.primary}/></Tool>
   </View>
   <Pressable accessibilityRole="switch" accessibilityState={{checked:settings.autoScanEnabled}}
      onPress={()=>update({autoScanEnabled:!settings.autoScanEnabled})}
      style={[styles.autoScan,{borderColor:palette.border,backgroundColor:palette.surface}]}>
      <Text style={{flex:1,color:palette.text,fontSize:12,fontFamily:'Jakarta-Bold'}}>
       {settings.autoScanEnabled?'Automatic sampling ON (may interrupt preview)':'Smooth preview mode · Analyze on demand'}
      </Text>
      <Text style={{color:palette.primary,fontSize:12,fontFamily:'Jakarta-Bold'}}>
       {settings.autoScanEnabled?'Turn off':'Enable automatic'}
      </Text>
   </Pressable>
   {cameraError?<Text style={{color:palette.error,marginTop:8,fontSize:13}}>Camera error: {cameraError}</Text>:null}
   <Card palette={palette} style={{marginTop:14,padding:16}}>
    <Text style={{color:palette.text,fontFamily:'Jakarta-Bold',fontSize:15}}>Recognition status</Text>
    <Text accessibilityRole="text" style={{color:palette.textSecondary,fontSize:13,lineHeight:21,marginTop:6}}>
     {vision.available?(
       cameraError?'Camera could not start: '+cameraError:
       vision.error?'Detector error: '+vision.error:
       vision.status==='detected'?'Possible object categories: '+vision.frame?.objects.filter(o=>o.hasClass).map(o=>o.label).join(', '):
       vision.status==='no-result'?'No confidently classified category in this sample. Objects may still be present.':
       vision.status==='scanning'?'Analyzing camera snapshot…':
       settings.autoScanEnabled?'On-device ML Kit ready. Automatic snapshots every ~8 seconds.':'Smooth camera preview; tap Analyze now to detect an object.'
     ):'Android development build required for ML Kit and microphone recognition. Not available inside Expo Go.'}
    </Text>
    {mode==='reading'?<Text style={{color:palette.text,fontSize:13,lineHeight:22,marginTop:8}}>
      {vision.lastRead||'Reading currently supports printed Latin/English text. Urdu OCR is not yet implemented.'}
    </Text>:null}
    <Text style={{color:palette.textMuted,marginTop:9,fontSize:11}}>Frames analyzed: {vision.samples} · {voice.listening?'Voice active':voice.error?'Voice: '+voice.error:'Voice off'} {voice.transcript?'· Heard: '+voice.transcript:''}</Text>
   </Card>
   <View style={[styles.warning,{borderColor:palette.border}]}>
     <ShieldAlert color={palette.warning} size={18}/>
     <Text style={{color:palette.textSecondary,fontSize:11,lineHeight:18,flex:1}}>
       This prototype does not identify safe paths, road crossings, vehicle movement, curbs or all obstacles. Never use it as a walking or road-safety aid.
     </Text>
   </View>
   <View style={{height:112}}/>
  </ScrollView>
  <Modal visible={fullscreen && running} animationType="slide"
    presentationStyle="fullScreen" statusBarTranslucent onRequestClose={stop}>
    <View style={styles.cameraModal}>
      {fullscreen && running ? (
        <CameraView ref={camera} style={StyleSheet.absoluteFillObject}
          facing={settings.cameraFacing}
          zoom={Math.min(1,Math.max(0,(settings.zoom-1)/2))}
          animateShutter={false}
          onCameraReady={()=>{setReady(true);setCameraError('');}}
          onMountError={e=>{setReady(false);setCameraError(e.message);}} />
      ) : null}
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}
        onLayout={e=>{const {width,height}=e.nativeEvent.layout;
          setDimensions(v=>v.width===width&&v.height===height?v:{width,height});}}>
        {mode==='look'&&boxes.map(b=>b.position&&<View key={b.key}
          style={[styles.box,{left:b.position.left,top:b.position.top,width:b.position.width,height:b.position.height}]}>
          <Text style={styles.boxTitle}>{b.label}</Text>
        </View>)}
      </View>
      <SafeAreaView edges={['top','bottom']} style={styles.modalOverlay} pointerEvents="box-none">
        <View style={styles.modalHeader}>
          <View style={{flex:1}}>
            <Text style={styles.modalHeading}>{mode==='reading'?'READ TEXT':'VISION CAMERA'}</Text>
            <Text style={styles.modalNote}>{cameraError ? cameraError : ready ? 'Camera ready · Tap Analyze to identify' : 'Opening camera…'}</Text>
          </View>
          <Pressable accessibilityRole="button"
            accessibilityLabel={voice.listening?'Stop microphone':'Speak camera command'}
            onPress={()=>{if(voice.listening)voice.stop();else{stopSpeaking();setTimeout(()=>{void voice.start();},260);}}}
            style={styles.modalClose}>
            {voice.listening?<Mic color="#FFFFFF" size={22}/>:<MicOff color="#FFFFFF" size={22}/>}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Close camera" onPress={stop}
            style={styles.modalClose}><Text style={{color:'#FFFFFF',fontWeight:'700'}}>Close</Text></Pressable>
        </View>
        <View pointerEvents="none" style={{flex:1}}/>
        <View style={styles.modalFooter}>
          <Text style={{color:'#FFFFFF',textAlign:'center',marginBottom:9,fontSize:12}}>
            {vision.error?'Recognition error: '+vision.error:
              vision.status==='detected'?'Recognized broad object categories':
              settings.autoScanEnabled?'Automatic snapshots every ~8s; preview may pause':
              'Live preview · analysis when you tap'}
          </Text>
          <View style={{flexDirection:'row',gap:10}}>
            <Pressable accessibilityRole="button" accessibilityLabel="Flip camera"
              onPress={flip} style={styles.modalSmallButton}><FlipHorizontal color="#FFFFFF" size={22}/></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={mode==='reading'?'Read text':'Analyze now'}
              disabled={!ready || !vision.available}
              onPress={()=>{void analyze(mode==='reading');}}
              style={[styles.modalAnalyze,{opacity:ready?1:.55}]}>
              <ScanEye color="#FFFFFF" size={22}/>
              <Text style={{color:'#FFFFFF',fontFamily:'Jakarta-Bold',fontSize:16}}>
                {mode==='reading'?'Read text':'Analyze now'}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Stop camera"
              onPress={stop} style={styles.modalSmallButton}><CameraOff color="#FFFFFF" size={22}/></Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  </Modal>
 </SafeAreaView>;
}
function Tool({label,onPress,palette,children}:{label:string;onPress:()=>void;palette:any;children:React.ReactNode}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={()=>{haptic('light');onPress();}}
  style={[styles.tool,{borderColor:palette.border,backgroundColor:palette.surface}]}>
  {children}<Text style={{color:palette.text,fontSize:12,fontFamily:'Jakarta-Bold',marginTop:6}}>{label}</Text>
 </Pressable>;
}
const styles=StyleSheet.create({
 cameraModal:{flex:1,backgroundColor:'#071923'},
 modalOverlay:{flex:1,justifyContent:'space-between',paddingHorizontal:15},
 modalHeader:{marginTop:25,flexDirection:'row',alignItems:'center',backgroundColor:'rgba(3,29,33,.78)',padding:14,borderRadius:14,gap:12},
 modalHeading:{color:'#FFFFFF',fontSize:18,fontFamily:'Jakarta-ExtraBold'},
 modalNote:{color:'#E1F8F0',fontSize:12,marginTop:5},
 modalClose:{padding:12,borderRadius:12,backgroundColor:'#087566'},
 modalFooter:{backgroundColor:'rgba(3,29,33,.78)',borderRadius:18,padding:14,marginBottom:12},
 modalSmallButton:{width:52,minHeight:53,alignItems:'center',justifyContent:'center',backgroundColor:'#285A5C',borderRadius:14},
 modalAnalyze:{flex:1,minHeight:53,flexDirection:'row',gap:8,alignItems:'center',justifyContent:'center',backgroundColor:'#087566',borderRadius:14},
 page:{paddingHorizontal:17,paddingTop:12,paddingBottom:20,maxWidth:760,alignSelf:'center',width:'100%'},
 head:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:17},
 kicker:{fontSize:10,fontFamily:'Jakarta-Bold',letterSpacing:1.5},
 heading:{fontSize:29,fontFamily:'Jakarta-ExtraBold',marginTop:4},
 mic:{width:49,height:49,justifyContent:'center',alignItems:'center',borderRadius:16,borderWidth:1},
 modes:{flexDirection:'row',gap:9,marginBottom:12},
 mode:{flex:1,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8,borderWidth:1,borderRadius:14,minHeight:49},
 stage:{position:'relative',width:'100%',borderRadius:22,backgroundColor:'#081923',borderWidth:1,borderColor:'#28575D'},
 empty:{flex:1,justifyContent:'center',alignItems:'center',padding:30},
 emptyTitle:{color:'#F2FFFA',fontSize:19,fontFamily:'Jakarta-Bold',marginTop:15},
 emptyBody:{color:'#B7D1D4',textAlign:'center',fontSize:12,lineHeight:20,marginTop:8},
 liveBadge:{position:'absolute',top:16,left:16,flexDirection:'row',alignItems:'center',gap:7,padding:10,backgroundColor:'rgba(4,26,33,.78)',borderRadius:10},
 liveText:{color:'#FFFFFF',fontFamily:'Jakarta-Bold',fontSize:10},
 bottomBadge:{position:'absolute',bottom:14,left:14,right:14,padding:11,borderRadius:11,backgroundColor:'rgba(4,24,31,.8)'},
 bottomText:{color:'#B9F9E1',fontSize:10,fontFamily:'Jakarta-Bold',letterSpacing:.65},
 box:{position:'absolute',borderWidth:2,borderColor:'#89FFD5',borderRadius:5,overflow:'hidden'},
 boxTitle:{alignSelf:'flex-start',backgroundColor:'#0C4A42',color:'#FFFFFF',fontSize:11,fontWeight:'700',paddingHorizontal:5,paddingVertical:3,maxWidth:'100%'},
 tools:{flexDirection:'row',gap:9,marginTop:12},
 tool:{flex:1,borderRadius:15,borderWidth:1,alignItems:'center',padding:12,minHeight:78},
 actions:{flexDirection:'row',gap:9,marginTop:12,marginBottom:12},
 autoScan:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderRadius:13,borderWidth:1,padding:12,marginTop:14,gap:10},
 warning:{flexDirection:'row',gap:10,borderTopWidth:1,paddingTop:15,marginTop:16}
});

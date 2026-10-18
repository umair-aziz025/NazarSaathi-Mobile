import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeftRight, Camera, CameraOff, CircleHelp, Eye, FlipHorizontal,
  ScanEye, ShieldAlert, SlidersHorizontal, Sparkles, Volume2, ZoomIn, ZoomOut } from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SPACING } from '@/lib/theme';
import { haptic } from '@/lib/haptics';
import { logUsage } from '@/lib/supabase';

export default function VisionScreen() {
 const {settings,update,announceLocalized,palette}=useAppSettings();
 const lang=useLang();
 const [permission,requestPermission]=useCameraPermissions();
 const [cameraActive,setCameraActive]=useState(false);
 const [busy,setBusy]=useState(false);
 const [photoUri,setPhotoUri]=useState<string|null>(null);
 const camera=useRef<CameraView|null>(null);
 const {width,height}=useWindowDimensions();
 useEffect(()=>{logUsage('vision_view',lang);},[lang]);
 const start=async()=>{
  haptic('light');
  try{
   const response=permission?.granted?permission:await requestPermission();
   if(!response?.granted){
    announceLocalized('Camera access is required to preview the camera. You can change permissions in device settings.','کیمرے کا منظر دیکھنے کے لیے اجازت درکار ہے۔');
    return;
   }
   setPhotoUri(null);setCameraActive(true);
   announceLocalized('Camera preview started. Object recognition is not connected to a native AI model yet.','کیمرہ شروع ہو گیا ہے، لیکن اشیاء کی شناخت کا ماڈل ابھی منسلک نہیں۔');
   logUsage('vision_start',lang);
  }catch{
   announceLocalized('The camera could not start. Please check permission.','کیمرہ شروع نہیں ہوا۔ براہ کرم اجازت چیک کریں۔');
  }
 };
 const stop=()=>{haptic('light');setCameraActive(false);setPhotoUri(null);logUsage('vision_stop',lang);};
 const capture=async()=>{
  if(!camera.current||busy||!cameraActive)return;
  setBusy(true);haptic('medium');
  try{
   const photo=await camera.current.takePictureAsync({quality:.8,skipProcessing:false});
   if(photo?.uri){
    setPhotoUri(photo.uri);
    announceLocalized('Photo captured. Object analysis is not yet available in this mobile prototype.','تصویر لے لی گئی۔ اس موبائل نمونے میں اشیاء کی شناخت ابھی دستیاب نہیں۔');
    logUsage('vision_capture',lang);
   }
  }catch{announceLocalized('Unable to capture the photo.','تصویر نہیں لی جا سکی۔');}
  finally{setBusy(false);}
 };
 const flip=()=>{
  haptic('light');const facing=settings.cameraFacing==='back'?'front':'back';
  update({cameraFacing:facing});
  announceLocalized(facing==='front'?'Front camera selected.':'Rear camera selected.',facing==='front'?'سامنے والا کیمرہ منتخب ہوا۔':'پیچھے والا کیمرہ منتخب ہوا۔');
 };
 const zoom=(delta:number)=>{
  const next=Math.min(3,Math.max(1,settings.zoom+delta));
  update({zoom:next});
  announceLocalized('Camera zoom adjusted.','کیمرے کا زوم تبدیل کر دیا گیا۔');
 };
 const darkCamera='#0B1923';
 return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:palette.background}}>
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.page}>
   <View style={styles.titleRow}>
    <View style={{flex:1}}>
      <Text style={[styles.kicker,{color:palette.primary}]}>01 / CAMERA STUDIO</Text>
      <Text style={[styles.title,{color:palette.text}]}>{lang==='ur'?'لائیو ویژن':'Vision studio'}</Text>
      <Text style={[styles.subtitle,{color:palette.textSecondary}]}>{lang==='ur'?'آپ کا منظر، آپ کے کنٹرول میں':'Your world, through the lens.'}</Text>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'بیان آن یا آف':'Toggle spoken feedback'}
     onPress={()=>{
      update({narrationEnabled:!settings.narrationEnabled});
      announceLocalized(settings.narrationEnabled?'Spoken feedback paused.':'Spoken feedback enabled.',
       settings.narrationEnabled?'آواز بند کر دی گئی۔':'آواز شروع ہو گئی۔');
     }}
     style={[styles.audioToggle,{backgroundColor:palette.primarySoft,borderColor:palette.border}]}>
     <Volume2 color={palette.primary} size={21}/><Text style={[styles.audioText,{color:palette.primary}]}>{settings.narrationEnabled?'ON':'OFF'}</Text>
    </Pressable>
   </View>

   <View style={[styles.cameraStage,{height:Math.min(width<400?440:490,Math.max(300,height*.51)),backgroundColor:darkCamera}]}>
    {cameraActive&&permission?.granted?(
      <CameraView ref={camera} style={StyleSheet.absoluteFillObject} facing={settings.cameraFacing}
        zoom={Math.min(1,Math.max(0,(settings.zoom-1)/2))} />
    ):photoUri?(
      <Image source={{uri:photoUri}} style={StyleSheet.absoluteFillObject} resizeMode="cover"/>
    ):(
      <LinearGradient colors={['#152E38','#081926','#101528']} style={styles.emptyCamera}>
       <View style={styles.emptyRings}><ScanEye color="#8AF4D2" size={78} strokeWidth={1.1}/></View>
       <Text style={styles.emptyTitle}>{lang==='ur'?'دیکھنے کے لیے تیار':'Ready when you are.'}</Text>
       <Text style={styles.emptyCaption}>{lang==='ur'?'شروع کرنے کے لیے کیمرہ کھولیں':'Open the camera to see a live preview.'}</Text>
      </LinearGradient>
    )}
    <View pointerEvents="none" style={[styles.frameCorner,styles.cTL]}/>
    <View pointerEvents="none" style={[styles.frameCorner,styles.cTR]}/>
    <View pointerEvents="none" style={[styles.frameCorner,styles.cBL]}/>
    <View pointerEvents="none" style={[styles.frameCorner,styles.cBR]}/>
    <View style={styles.liveBadge}>
      <View style={[styles.dot,{backgroundColor:cameraActive?'#A2F6D0':'#9CAEB4'}]}/>
      <Text style={styles.liveLabel}>{cameraActive?'CAMERA LIVE':'CAMERA STANDBY'}</Text>
    </View>
    <View style={styles.cameraHUD}><ScanEye size={16} color="#A1EED7"/>
      <Text style={styles.hudText}>{lang==='ur'?'شناخت کے لیے AI ماڈل درکار':'AI DETECTOR NOT CONNECTED'}</Text>
    </View>
   </View>

   <View style={styles.toolRow}>
    <Tool icon={<FlipHorizontal color={palette.primary} size={22}/>} label={lang==='ur'?'پلٹیں':'Flip'} palette={palette} onPress={flip}/>
    <Tool icon={<ZoomOut color={palette.primary} size={22}/>} label={lang==='ur'?'زوم کم':'Zoom −'} palette={palette} onPress={()=>zoom(-.5)} disabled={settings.zoom<=1}/>
    <Tool icon={<ZoomIn color={palette.primary} size={22}/>} label={lang==='ur'?'زوم زیادہ':'Zoom +'} palette={palette} onPress={()=>zoom(.5)} disabled={settings.zoom>=3}/>
   </View>

   <View style={styles.actionRow}>
     {cameraActive?<Button palette={palette} variant="ghost" onPress={stop} style={{flex:1}} icon={<CameraOff size={18} color={palette.text}/>}>{lang==='ur'?'بند کریں':'Stop'}</Button>
      :<Button palette={palette} size="lg" onPress={start} style={{flex:1}} icon={<Camera size={19} color={palette.primary==='#8CF4D1'?'#08382D':'#FFFFFF'}/>}>{lang==='ur'?'کیمرہ کھولیں':'Open camera'}</Button>}
     {cameraActive?<Button palette={palette} size="md" onPress={capture} disabled={busy} style={{flex:1}} icon={<Camera size={19} color={palette.primary==='#8CF4D1'?'#08382D':'#FFFFFF'}/>}>
        {lang==='ur'?'تصویر لیں':'Capture photo'}
      </Button>:null}
   </View>
   {photoUri?<View style={[styles.photoNote,{backgroundColor:palette.primarySoft}]}>
    <Camera color={palette.primary} size={18}/><Text style={{color:palette.text,flex:1,fontSize:13}}>
     {lang==='ur'?'تصویر محفوظ ہوئی۔ تصویر پر حقیقی شناخت کے لیے ماڈل درکار ہے۔':'Photo captured locally. AI identification requires a connected native model.'}
    </Text></View>:null}

   <Card palette={palette} style={{marginTop:17,padding:17}}>
     <View style={{flexDirection:'row',gap:11,alignItems:'flex-start'}}>
       <View style={[styles.infoIcon,{backgroundColor:palette.primarySoft}]}><ShieldAlert color={palette.primary} size={22}/></View>
       <View style={{flex:1}}><Text style={[styles.noteTitle,{color:palette.text}]}>{lang==='ur'?'شناخت کا ماڈل ابھی دستیاب نہیں':'Vision model integration pending'}</Text>
         <Text style={[styles.noteBody,{color:palette.textSecondary}]}>{lang==='ur'?'یہ کیمرہ کا اصلی منظر ہے، لیکن اشیاء کے نام ابھی حقیقی ماڈل سے شناخت نہیں ہو رہے۔':'This is a real camera preview. Earlier preview labels were simulated, so they have been removed rather than presented as real detections. Actual native on-device ML still needs integration and phone testing.'}</Text>
       </View>
     </View>
   </Card>
   <View style={[styles.safety,{borderColor:palette.border}]}><ShieldAlert color={palette.warning} size={16}/>
     <Text style={{color:palette.textSecondary,flex:1,fontSize:11,lineHeight:17}}>
     {lang==='ur'?'اسے محفوظ راستہ تلاش کرنے یا خطرات سے بچنے کے لیے استعمال نہ کریں۔':'Not suitable for avoiding hazards, detecting safe walking routes, or crossing roads.'}</Text></View>
   <View style={{height:105}}/>
  </ScrollView>
 </SafeAreaView>;
}
function Tool({icon,label,palette,onPress,disabled}:{icon:React.ReactNode;label:string;palette:any;onPress:()=>void;disabled?:boolean}){
return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:!!disabled}} disabled={disabled} onPress={()=>{haptic('light');onPress();}}
  style={({pressed})=>[styles.tool,{backgroundColor:palette.surface,borderColor:palette.border,opacity:disabled?.42:pressed?.8:1}]}>
  {icon}<Text style={{fontSize:12,fontFamily:'Jakarta-Bold',color:palette.text,marginTop:7}}>{label}</Text>
</Pressable>;
}
const styles=StyleSheet.create({
 page:{paddingHorizontal:18,paddingTop:12,paddingBottom:20,maxWidth:720,width:'100%',alignSelf:'center'},
 titleRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:19,gap:9},
 kicker:{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:1.5},
 title:{fontFamily:'Jakarta-ExtraBold',fontSize:29,lineHeight:38,letterSpacing:-1,marginTop:6},
 subtitle:{fontFamily:'Jakarta-Regular',fontSize:13,lineHeight:20,marginTop:3},
 audioToggle:{flexDirection:'row',gap:6,alignItems:'center',justifyContent:'center',borderRadius:16,borderWidth:1,paddingHorizontal:12,minHeight:47},
 audioText:{fontFamily:'Jakarta-Bold',fontSize:10},
 cameraStage:{position:'relative',overflow:'hidden',borderRadius:27,borderWidth:1,borderColor:'#375B60',justifyContent:'center'},
 emptyCamera:{flex:1,alignItems:'center',justifyContent:'center',padding:28},
 emptyRings:{width:166,height:166,borderRadius:90,borderWidth:1,borderColor:'rgba(145,244,213,.4)',alignItems:'center',justifyContent:'center',backgroundColor:'rgba(39,139,128,.14)',marginBottom:21},
 emptyTitle:{fontFamily:'Jakarta-ExtraBold',fontSize:21,color:'#F2FFFB'},
 emptyCaption:{fontFamily:'Jakarta-Regular',color:'#A5C7CD',fontSize:12,textAlign:'center',marginTop:8,lineHeight:19},
 frameCorner:{position:'absolute',width:22,height:22,borderColor:'#89F1D0',borderStyle:'solid'},
 cTL:{top:20,left:18,borderTopWidth:2,borderLeftWidth:2},cTR:{top:20,right:18,borderTopWidth:2,borderRightWidth:2},
 cBL:{bottom:23,left:18,borderBottomWidth:2,borderLeftWidth:2},cBR:{bottom:23,right:18,borderBottomWidth:2,borderRightWidth:2},
 liveBadge:{position:'absolute',top:21,left:48,paddingVertical:6,paddingHorizontal:9,borderRadius:25,backgroundColor:'rgba(3,23,28,.71)',flexDirection:'row',gap:7,alignItems:'center'},
 dot:{height:7,width:7,borderRadius:4},
 liveLabel:{fontFamily:'Jakarta-Bold',color:'#F3FCF9',fontSize:9,letterSpacing:1},
 cameraHUD:{position:'absolute',bottom:28,left:26,right:26,flexDirection:'row',gap:8,alignItems:'center',padding:13,borderRadius:13,backgroundColor:'rgba(3,22,30,.76)'},
 hudText:{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:.8,color:'#B8EEDA',flex:1},
 toolRow:{flexDirection:'row',gap:10,marginTop:12},
 tool:{flex:1,borderRadius:17,borderWidth:1,minHeight:81,alignItems:'center',justifyContent:'center',paddingVertical:12},
 actionRow:{flexDirection:'row',gap:9,marginTop:12},
 photoNote:{flexDirection:'row',alignItems:'flex-start',gap:8,borderRadius:12,padding:12,marginTop:10},
 infoIcon:{height:45,width:45,borderRadius:14,alignItems:'center',justifyContent:'center'},
 noteTitle:{fontFamily:'Jakarta-Bold',fontSize:15,lineHeight:22},
 noteBody:{fontSize:12,lineHeight:19,marginTop:7},
 safety:{borderTopWidth:1,flexDirection:'row',gap:9,alignItems:'flex-start',paddingTop:16,marginTop:19}
});
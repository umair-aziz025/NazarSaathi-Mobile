import { useEffect, useState } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { requestNativeMicrophone } from '@/lib/nativeVision';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, AudioLines, Check, Globe2, Headphones, Mic2, ScanEye, ShieldCheck, Sparkles, Volume2, Waves } from 'lucide-react-native';
import { VisionOrb } from '@/components/VisionOrb';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { haptic } from '@/lib/haptics';
import { logUsage } from '@/lib/supabase';

export default function OnboardingScreen(){
 const {update,speak,palette}=useAppSettings(),lang=useLang(),router=useRouter();
 const [cameraPermission, requestCameraPermission] = useCameraPermissions();
 const [micGranted, setMicGranted] = useState(false);
 const [requesting, setRequesting] = useState(false);
 useEffect(()=>{logUsage('onboarding_view',lang);},[lang]);
 const choose=(value:'en'|'ur')=>{haptic('light');update({language:value});};
 const finish=async()=>{
  if(requesting)return;
  setRequesting(true);
  // Permission prompts are triggered only after the user selects Continue.
  // If denied, the app still opens with typed controls and a clear Settings route.
  let cameraAllowed=!!cameraPermission?.granted, micAllowed=micGranted;
  try {
    if(!cameraAllowed)cameraAllowed=!!(await requestCameraPermission())?.granted;
    if(!micAllowed)micAllowed=await requestNativeMicrophone();
    setMicGranted(micAllowed);
  }catch{}
  update({onboarded:true,permissionsOnboarded:true,voiceControlEnabled:micAllowed,spokenFeedbackEnabled:true});
  logUsage('onboarding_complete',lang);
  speak(lang==='ur'
    ? 'نظر ساتھی تیار ہے۔ مائیک کی اجازت کے بعد آواز کے احکام چالو ہیں۔ کہیں کیمرہ کھولو یا مدد۔'
    : 'NazarSaathi is ready. If microphone permission is allowed, voice control is enabled while the app is open. Say open camera, describe surroundings, or help. You can turn listening off by saying stop listening.');
  router.replace('/(tabs)');
  setRequesting(false);
 };
 const features=[
  {n:'01',Icon:ScanEye,title:lang==='ur'?'دیکھو اور سمجھو':'Explore with vision',body:lang==='ur'?'کیمرے کا منظر اور مستقبل کی شناخت کی سہولت':'Camera preview and vision tools',color:'#AAF6D8'},
  {n:'02',Icon:AudioLines,title:lang==='ur'?'اپنی زبان میں سنیں':'Hear in your language',body:lang==='ur'?'اردو اور انگریزی میں آواز':'English and Urdu speech output',color:'#B5AFFD'},
  {n:'03',Icon:ShieldCheck,title:lang==='ur'?'پہلے آپ کی رضا مندی':'You stay in control',body:lang==='ur'?'کیمرہ اور مائیکروفون کے لیے اجازت':'Permissions and accessible controls',color:'#F7C89B'}
 ];
 return <SafeAreaView edges={['top','bottom']} style={{flex:1,backgroundColor:palette.background}}>
 <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
   <View style={styles.top}>
    <View style={styles.logo}><ScanEye color={palette.primary} size={27}/></View>
    <View style={styles.steps}><View style={styles.stepActive}/><View style={styles.stepRest}/><View style={styles.stepRest}/></View>
    <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'انگریزی زبان کریں':'Change to Urdu'}
      onPress={()=>choose(lang==='ur'?'en':'ur')}
      style={[styles.switch,{borderColor:palette.border,backgroundColor:palette.surface}]}>
      <Globe2 color={palette.primary} size={17}/><Text style={{color:palette.text,fontFamily:'Jakarta-Bold',fontSize:12}}>{lang==='ur'?'English':'اردو'}</Text>
    </Pressable>
   </View>
   <LinearGradient colors={['#113D40','#13263A','#0B1527']} style={styles.hero}>
    <View style={styles.heroEyebrow}><Sparkles size={14} color="#A1F2D4"/><Text style={styles.heroEyebrowText}>MEET YOUR NEW COMPANION</Text></View>
    <VisionOrb size={180}/>
    <Text style={styles.bigTitle}>{lang==='ur'?'آپ کی دنیا۔ آپ کی آواز۔':'A world that\nspeaks to you.'}</Text>
    <Text style={styles.bigCaption}>{lang==='ur'?'نظر ساتھی — ایک ایسا تجربہ جو رسائی اور خود مختاری کو مرکز میں رکھتا ہے۔':'Meet NazarSaathi. Thoughtfully designed to help you interact with your surroundings, on your terms.'}</Text>
    <View style={styles.pill}><Waves color="#A8EBD9" size={15}/><Text style={styles.pillText}>BILINGUAL · ACCESSIBLE · HUMAN-CENTERED</Text></View>
   </LinearGradient>
   <View style={styles.section}>
    <Text style={[styles.kicker,{color:palette.primary}]}>DESIGNED AROUND YOU</Text>
    <Text style={[styles.title,{color:palette.text}]}>{lang==='ur'?'کیا کچھ ممکن ہے؟':'Everything begins here.'}</Text>
    {features.map(feature=>{
      const Icon=feature.Icon;
      return <View key={feature.n} style={[styles.feature,{backgroundColor:palette.surface,borderColor:palette.border}]}>
        <View style={[styles.featureIcon,{backgroundColor:'#112C38'}]}><Icon color={feature.color} size={23}/></View>
        <View style={{flex:1,minWidth:0}}>
          <Text style={[styles.featureTitle,{color:palette.text}]}>{feature.title}</Text>
          <Text style={[styles.featureBody,{color:palette.textSecondary}]}>{feature.body}</Text>
        </View>
        <Text style={[styles.number,{color:palette.textMuted}]}>{feature.n}</Text>
      </View>;
    })}
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'تعارف سنیں':'Hear the introduction'} onPress={()=>{
     speak(lang==='ur'?'نظر ساتھی میں خوش آمدید۔ یہاں کیمرہ، آواز اور ڈیمو چیک پوائنٹس موجود ہیں۔':'Welcome. NazarSaathi offers camera vision, text reading and optional voice commands. Before continuing, please allow camera and microphone access if you want these features. Voice listens only when you tap the microphone.');
   }} style={[styles.hear,{backgroundColor:palette.primarySoft,borderColor:palette.border}]}>
     <Headphones color={palette.primary} size={21}/>
     <View style={{flex:1}}><Text style={[styles.hearTitle,{color:palette.text}]}>{lang==='ur'?'تعارف سنیں':'Hear this introduction'}</Text><Text style={[styles.hearBody,{color:palette.textSecondary}]}>{lang==='ur'?'آواز سننے کے لیے ٹیپ کریں':'Tap for a spoken guide'}</Text></View>
     <Volume2 color={palette.primary} size={19}/>
   </Pressable>
   <View style={[styles.notice,{borderColor:palette.border}]}>
    <ShieldCheck color={palette.primary} size={19}/>
    <Text style={[styles.noticeText,{color:palette.textSecondary}]}>{lang==='ur'?'تحقیقی نمونہ ہے، مصدقہ نقل و حرکت کا آلہ نہیں۔ کیمرہ کی شناخت اور مائیکروفون کی خصوصیات ابھی مکمل نہیں۔':'Research prototype, not a mobility-safety aid. Your camera and microphone remain under Android permission control; a speech command cannot bypass a denied permission.'}</Text>
   </View>
   <View style={[styles.notice,{borderColor:palette.border,backgroundColor:palette.primarySoft,padding:13,borderRadius:14}]}>
     <ShieldCheck color={palette.primary} size={23}/>
     <View style={{flex:1}}>
       <Text style={{color:palette.text,fontFamily:'Jakarta-Bold',fontSize:15}}>
         {lang==='ur'?'کیمرے اور مائیک کی اجازت':'Camera and microphone permissions'}
       </Text>
       <Text style={{color:palette.textSecondary,fontSize:12,lineHeight:19,marginTop:4}}>
         {lang==='ur'
           ? 'جاری رکھیں دبانے پر اینڈرائیڈ آپ سے اجازت پوچھے گا۔ بعد میں سیٹنگز میں بدل سکتے ہیں۔'
           : 'Continue asks Android for camera and microphone access. If you allow the mic, hands-free listening starts while the app is open and pauses while NazarSaathi speaks. Say 'stop listening' to turn it off.'}
       </Text>
     </View>
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'اجازتیں پوچھیں اور شروع کریں':'Request permissions and continue'}
    onPress={finish} style={({pressed})=>[styles.cta,{backgroundColor:palette.primary,opacity:pressed?.83:1}]}>
    <Text style={[styles.ctaText,{color:palette.primary==='#8CF4D1'?'#063E34':'#FFFFFF'}]}>{requesting?(lang==='ur'?'براہ کرم انتظار کریں':'Requesting permissions…'):(lang==='ur'?'اجازتیں دے کر شروع کریں':'Continue · request permissions')}</Text>
    <ArrowRight color={palette.primary==='#8CF4D1'?'#063E34':'#FFFFFF'} size={22}/>
   </Pressable>
 </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({
 page:{paddingHorizontal:19,paddingTop:10,paddingBottom:34,maxWidth:660,width:'100%',alignSelf:'center'},
 top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:20},
 logo:{height:44,width:44,borderRadius:15,backgroundColor:'#DEF5ED',alignItems:'center',justifyContent:'center'},
 steps:{flexDirection:'row',gap:5,alignItems:'center'},stepActive:{height:6,width:26,borderRadius:6,backgroundColor:'#1C9B7E'},stepRest:{height:6,width:7,borderRadius:6,backgroundColor:'#C3D6D2'},
 switch:{borderWidth:1,borderRadius:13,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:12,minHeight:44},
 hero:{padding:22,borderRadius:32,overflow:'hidden',borderWidth:1,borderColor:'#28535B'},
 heroEyebrow:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},
 heroEyebrowText:{fontFamily:'Jakarta-Bold',fontSize:9,letterSpacing:1.5,color:'#A7EEDA'},
 bigTitle:{fontFamily:'Jakarta-ExtraBold',color:'#F8FFFC',fontSize:33,lineHeight:41,letterSpacing:-1.3,textAlign:'center',marginTop:1},
 bigCaption:{fontFamily:'Jakarta-Regular',fontSize:13,lineHeight:22,color:'#B8D3D4',textAlign:'center',marginTop:13},
 pill:{alignSelf:'center',flexDirection:'row',gap:8,alignItems:'center',marginTop:19,paddingVertical:9,paddingHorizontal:11,backgroundColor:'rgba(170,245,216,.12)',borderRadius:30},
 pillText:{color:'#B8E7D8',fontSize:8,letterSpacing:1.1,fontFamily:'Jakarta-Bold'},
 section:{marginTop:29,gap:11},
 kicker:{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:1.8},
 title:{fontFamily:'Jakarta-ExtraBold',fontSize:22,lineHeight:31,letterSpacing:-.7,marginBottom:6},
 feature:{flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderRadius:20,padding:13,minHeight:79},
 featureIcon:{height:47,width:47,borderRadius:15,alignItems:'center',justifyContent:'center'},
 featureTitle:{fontFamily:'Jakarta-Bold',fontSize:14,lineHeight:21},
 featureBody:{fontSize:12,lineHeight:18,marginTop:3},
 number:{fontFamily:'Jakarta-Bold',fontSize:11},
 hear:{borderRadius:19,borderWidth:1,marginTop:16,padding:15,flexDirection:'row',alignItems:'center',gap:12,minHeight:65},
 hearTitle:{fontFamily:'Jakarta-Bold',fontSize:13},hearBody:{fontSize:11,marginTop:4},
 notice:{borderTopWidth:1,flexDirection:'row',gap:10,marginTop:18,paddingVertical:14,alignItems:'flex-start'},
 noticeText:{fontSize:11,lineHeight:18,flex:1},
 cta:{marginTop:8,borderRadius:20,minHeight:62,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:12},
 ctaText:{fontFamily:'Jakarta-ExtraBold',fontSize:17}
});
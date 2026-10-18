import { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  Animated,
  Easing,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useRouter } from 'expo-router';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  ListChecks,
  Send, Headphones, AudioLines, ArrowRight, ShieldAlert, Keyboard,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SPACING, TYPO, RADIUS, isDark } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic, hapticNotify } from '@/lib/haptics';
import { parseVoiceCommand, ALL_COMMAND_PHRASES } from '@/lib/voiceCommands';
import { logUsage } from '@/lib/supabase';
import { AppSettings } from '@/lib/types';

type LogEntry = { text: string; action: string; matched: boolean; time: number };

export default function VoiceScreen() {
  const {
    settings,
    update,
    speak,
    speaking,
    announceLocalized,
    stopSpeaking,
    palette,
    systemDark,
  } = useAppSettings();
  const lang = useLang();
  const router = useRouter();
  const focused = useIsFocused();
  const [typed, setTyped] = useState('');
  const sr = useSpeechRecognition(lang, speaking);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [showCommands, setShowCommands] = useState(false);
  useEffect(() => { if (!focused) sr.stop(); }, [focused, sr.stop]);
  const pulse = useRef(new Animated.Value(0)).current;
  const settingsRef = useRef<AppSettings>(settings);
  settingsRef.current = settings;

  useEffect(() => {
    logUsage('voice_view', lang);
  }, [lang]);

  // Pulse animation while listening.
  useEffect(() => {
    if (sr.listening) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
    Animated.timing(pulse, { toValue: 0, duration: 200, useNativeDriver: true }).start();
  }, [sr.listening, pulse]);

  const dispatchCommand = useCallback(
    (action: string, raw: string) => {
      const s = settingsRef.current;
      const confirm = (en: string, ur: string) =>
        announceLocalized(en, ur);

      switch (action) {
        case 'flip_camera':
          update({
            cameraFacing: s.cameraFacing === 'back' ? 'front' : 'back',
          });
          confirm(
            s.cameraFacing === 'back' ? t('cameraFlippedToFront', 'en') : t('cameraFlippedToBack', 'en'),
            s.cameraFacing === 'back' ? t('cameraFlippedToFront', 'ur') : t('cameraFlippedToBack', 'ur')
          );
          break;
        case 'front_camera':
          update({ cameraFacing: 'front' });
          confirm(t('cameraFlippedToFront', 'en'), t('cameraFlippedToFront', 'ur'));
          break;
        case 'back_camera':
          update({ cameraFacing: 'back' });
          confirm(t('cameraFlippedToBack', 'en'), t('cameraFlippedToBack', 'ur'));
          break;
        case 'speak_urdu':
          update({ language: 'ur' });
          confirm(t('spokenLanguageSwitched', 'en'), t('spokenLanguageSwitched', 'ur'));
          break;
        case 'speak_english':
          update({ language: 'en' });
          confirm(t('spokenLanguageSwitched', 'en'), t('spokenLanguageSwitched', 'ur'));
          break;
        case 'light_theme':
          update({ theme: 'light' });
          confirm(t('themeSwitchedLight', 'en'), t('themeSwitchedLight', 'ur'));
          break;
        case 'dark_theme':
          update({ theme: 'dark' });
          confirm(t('themeSwitchedDark', 'en'), t('themeSwitchedDark', 'ur'));
          break;
        case 'fast_model':
          update({ modelSpeed: 'fast' });
          confirm(t('modelSwitchedFast', 'en'), t('modelSwitchedFast', 'ur'));
          break;
        case 'detailed_model':
          update({ modelSpeed: 'detailed' });
          confirm(t('modelSwitchedDetailed', 'en'), t('modelSwitchedDetailed', 'ur'));
          break;
        case 'zoom_in':
          update({ zoom: Math.min(3, s.zoom + 0.5) });
          confirm(t('zoomIncreased', 'en'), t('zoomIncreased', 'ur'));
          break;
        case 'zoom_out':
          update({ zoom: Math.max(1, s.zoom - 0.5) });
          confirm(t('zoomDecreased', 'en'), t('zoomDecreased', 'ur'));
          break;
        case 'focus_assist_on':
          update({ density: 'focus' });
          confirm(t('focusAssistOn', 'en'), t('focusAssistOn', 'ur'));
          break;
        case 'more_detections':
          update({ density: 'more' });
          confirm(t('moreDetectionsOn', 'en'), t('moreDetectionsOn', 'ur'));
          break;
        case 'pause_descriptions':
          update({ narrationEnabled: false });
          confirm(t('narrationPaused', 'en'), t('narrationPaused', 'ur'));
          break;
        case 'describe_continuously':
          update({ narrationEnabled: true });
          confirm(t('narrationResumed', 'en'), t('narrationResumed', 'ur'));
          break;
        case 'auto_scan_on':
          update({autoScanEnabled:true});
          confirm('Automatic analysis enabled, camera snapshots may interrupt the preview.','خودکار شناخت چل رہی ہے۔');
          break;
        case 'auto_scan_off':
          update({autoScanEnabled:false});
          confirm('Smooth camera preview enabled. Tap Analyze now to recognize a scene.','خودکار شناخت بند ہے۔');
          break;
        case 'open_places':
          router.push('/(tabs)/checkpoints');
          confirm('Opening places. Demo checkpoints are not real mapped routes.','نمائشی چیک پوائنٹس کھل رہے ہیں۔');
          break;
        case 'scan_barcode':
          router.push('/(tabs)/checkpoints?scan=1');
          confirm('Open QR scanner. Point the camera at a code.','کیو آر اسکینر کھل رہا ہے۔');
          break;
        case 'open_settings':
          router.push('/(tabs)/settings');
          confirm('Opening settings.','ترتیبات کھل رہی ہیں۔');
          break;
        case 'reading_mode':
        case 'start_reading':
          update({visionMode:'reading'});
          router.push('/vision?command=reading');
          confirm('Reading mode selected.','پڑھنے کا موڈ شروع ہوا۔');
          break;
        case 'look_mode':
          update({visionMode:'look'});
          router.push('/vision?command=vision');
          confirm('Vision mode selected.','ویژن موڈ شروع ہوا۔');
          break;
        case 'capture':
          router.push('/vision?command=analyze');
          confirm('Opening camera analysis.','کیمرے کی شناخت کھل رہی ہے۔');
          break;
        case 'take_picture_read':
        case 'read_this':
          update({visionMode:'reading'});
          router.push('/vision?command=read');
          confirm('Opening reading mode. Point the camera at printed English text.','متن پڑھنے کا موڈ کھل رہا ہے۔');
          break;
        case 'available_functions':
          speak(
            lang === 'ur'
              ? 'آپ کہہ سکتے ہیں: کیمرہ پلٹیں، زوم بڑھاؤ، بیان بند کرو، اردو بولو، سفید تھیم، تصویر کھینچو۔'
              : 'You can say: flip camera, zoom in, pause descriptions, speak Urdu, light theme, take a picture.'
          );
          break;
        case 'current_settings':
          speak(
            lang === 'ur'
              ? `زبان اردو، تھیم ${isDark(s.theme, systemDark) ? 'گہرا' : 'سفید'}، بیان ${s.narrationEnabled ? 'چالو' : 'بند'}۔`
              : `Language ${s.language}, theme ${isDark(s.theme, systemDark) ? 'dark' : 'light'}, narration ${s.narrationEnabled ? 'on' : 'off'}.`
          );
          break;
        case 'help':
          speak(
            lang === 'ur'
              ? 'مدد: کیمرہ چلائیں، آواز سے حکم دیں، یا چیک پوائنٹس دیکھیں۔'
              : 'Help: start the camera, give a voice command, or view checkpoints.'
          );
          break;
        case 'what_is_in_front':
        case 'enable_vision':
        case 'start_camera':
          router.push('/vision?command=analyze');
          confirm('Opening live vision. Possible object categories will be narrated.','ویژن کھل رہا ہے۔ پہچانی گئی چیزوں کا بیان ہو گا۔');
          break;
        case 'stop_camera':
          router.push('/vision?command=stop');
          break;
        case 'unrecognized':
          confirm(t('unrecognized', 'en'), t('unrecognized', 'ur'));
          break;
        default:
          break;
      }
      // Avoid repeated haptic patterns when voice commands and TTS overlap.
    },
    [update, announceLocalized, speak, lang, router]
  );

  // Process each ASR result once, even when settings or TTS trigger rerenders.
  const processedResultId = useRef(0);
  const recentCommand = useRef({action:'', time:0});
  useEffect(() => {
    if (!focused || !sr.transcript || sr.resultId === processedResultId.current) return;
    processedResultId.current = sr.resultId;
    const result = parseVoiceCommand(sr.transcript, lang);
    const now = Date.now();
    if (recentCommand.current.action === result.action && now - recentCommand.current.time < 4500) return;
    recentCommand.current = {action: result.action, time:now};
    setHistory(h => [{text:sr.transcript,action:result.action,matched:result.matched,time:now}, ...h].slice(0,8));
    logUsage('voice_command',lang,result.action);
    dispatchCommand(result.action,result.rawText);
  }, [sr.resultId, sr.transcript, focused, lang, dispatchCommand]);

  const onMicTap = useCallback(() => {
    if (speaking) {
      stopSpeaking();
      setTimeout(()=>{void sr.start();},250);
    } else {
      void sr.start();
    }
    sr.clearTranscript();
  }, [speaking, sr.start, sr.clearTranscript, stopSpeaking]);

  const unsupportedOnNative = !sr.supported;
  const submitText = (value: string) => {
    const phrase=value.trim();if(!phrase)return;
    haptic('light');
    const parsed=parseVoiceCommand(phrase,lang);
    setHistory(h=>[{text:phrase,action:parsed.action,matched:parsed.matched,time:Date.now()},...h].slice(0,8));
    logUsage('typed_command',lang,parsed.action);
    dispatchCommand(parsed.action,parsed.rawText);
    setTyped('');
  };

  return (
   <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:palette.background}}>
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
      <View style={styles.titleRow}>
       <View><Text style={[styles.kicker,{color:palette.primary}]}>02 / VOICE STUDIO</Text>
         <Text style={[styles.title,{color:palette.text}]}>{lang==='ur'?'آواز ساتھی':'Voice companion'}</Text>
         <Text style={[styles.subtitle,{color:palette.textSecondary}]}>{lang==='ur'?'آپ کی زبان، آپ کا اختیار':'Your words. Your way.'}</Text>
       </View>
       <View style={[styles.audioIcon,{backgroundColor:palette.primarySoft}]}><AudioLines color={palette.primary} size={24}/></View>
      </View>

      <LinearGradient colors={['#163F44','#14243A','#0B1829']} style={styles.voiceHero}>
       <View style={styles.liveRow}><View style={[styles.dot,{backgroundColor:sr.listening?'#95F9CF':'#90A5B1'}]}/>
        <Text style={styles.liveLabel}>{sr.listening?'LISTENING':'VOICE INTERFACE'}</Text></View>
       <View style={styles.micStage}>
        <Animated.View style={[styles.micOuter,{
          transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[1,1.09]})}],
          borderColor:sr.listening?'#B5FFE4':'rgba(158,245,213,.24)'}]}>
          <Pressable accessibilityRole="button"
            accessibilityLabel={unsupportedOnNative?'Native microphone recognition is not yet connected':sr.listening?'Stop microphone':'Start microphone recognition'}
            disabled={unsupportedOnNative}
            onPress={sr.listening?sr.stop:onMicTap}
            style={({pressed})=>[styles.micInner,{backgroundColor:sr.listening?'#8CF3D0':'#C8FFE8',opacity:unsupportedOnNative?.48:pressed?.85:1}]}>
             {sr.listening?<Mic color="#0B463C" size={42} strokeWidth={2}/>:<MicOff color="#0B463C" size={39} strokeWidth={1.9}/>}
          </Pressable>
        </Animated.View>
        <Text style={styles.micTitle}>{unsupportedOnNative?(lang==='ur'?'وائس ان پٹ ابھی دستیاب نہیں':'Speech unavailable on this build'):(sr.listening?(lang==='ur'?'سن رہا ہوں':'Listening now'):(lang==='ur'?'بولنے کے لیے ٹیپ کریں':'Tap to speak'))}</Text>
        <Text style={styles.micCaption}>{unsupportedOnNative?
          (lang==='ur'?'آپ ابھی ٹائپ کر کے کمانڈ دے سکتے ہیں۔':'Voice-to-text needs a native speech recognition module. Try typed commands below.'):
          (lang==='ur'?'ایک حکم بولیں، پھر دوبارہ مائیک دبائیں۔':'One spoken command per tap. Tap again for the next command.')}</Text>
       </View>
       <View style={styles.voiceFooter}><AudioLines color="#9EF4D3" size={18}/><Text style={styles.voiceFooterText}>URDU + ENGLISH OUTPUT</Text><View style={styles.waveBars}><View style={[styles.waveBar,{height:7}]}/><View style={[styles.waveBar,{height:18}]}/><View style={[styles.waveBar,{height:12}]}/><View style={[styles.waveBar,{height:23}]}/><View style={[styles.waveBar,{height:9}]}/></View></View>
      </LinearGradient>

      {unsupportedOnNative?<View style={[styles.notice,{borderColor:palette.border,backgroundColor:palette.primarySoft}]}>
        <ShieldAlert color={palette.primary} size={20}/>
        <Text style={[styles.noticeText,{color:palette.textSecondary}]}>{lang==='ur'?'مائیکروفون کی شناخت کے لیے اینڈرائیڈ ڈیولپمنٹ بلڈ درکار ہے۔ آپ ٹائپ بھی کر سکتے ہیں۔':'Native microphone recognition needs an Android development build with a supported system speech service. Expo Go cannot load this module. Typed commands remain available.'}</Text>
      </View>:null}
      {sr.error?<View style={[styles.notice,{borderColor:palette.border,backgroundColor:palette.surface}]}>
       <ShieldAlert color={palette.warning} size={20}/><Text style={[styles.noticeText,{color:palette.textSecondary}]}>{String(sr.error)}</Text>
      </View>:null}

      <View style={styles.sectionRow}><Text style={[styles.sectionTitle,{color:palette.text}]}>{lang==='ur'?'ایک کمانڈ لکھیں':'Ask NazarSaathi'}</Text><Keyboard color={palette.primary} size={21}/></View>
      <View style={[styles.commandBox,{backgroundColor:palette.surface,borderColor:palette.border}]}>
       <TextInput style={[styles.textInput,{color:palette.text}]} value={typed} onChangeText={setTyped}
        placeholder={lang==='ur'?'مثلاً، انگریزی بولو':'e.g. Speak Urdu or flip camera'}
        placeholderTextColor={palette.textMuted}
        accessibilityLabel={lang==='ur'?'کمانڈ لکھیں':'Type a voice command'}
        returnKeyType="send" onSubmitEditing={()=>submitText(typed)}/>
       <Pressable accessibilityRole="button" accessibilityLabel="Send command" onPress={()=>submitText(typed)}
        style={[styles.send,{backgroundColor:palette.primary}]}>
        <Send color={palette.primary==='#8CF4D1'?'#09382C':'#FFFFFF'} size={20}/>
       </Pressable>
      </View>

      <View style={styles.sectionRow}><Text style={[styles.sectionTitle,{color:palette.text}]}>{lang==='ur'?'فوری احکام':'Try a command'}</Text>
       <Headphones color={palette.primary} size={19}/></View>
      <View style={styles.suggestions}>
       {[
        {en:'Speak Urdu',ur:'اردو بولو'},
        {en:'Flip camera',ur:'کیمرہ پلٹیں'},
        {en:'Pause descriptions',ur:'بیان بند کرو'},
        {en:'Current settings',ur:'موجودہ ترتیبات'}
       ].map((item)=><Pressable key={item.en} accessibilityRole="button"
          accessibilityLabel={lang==='ur'?item.ur:item.en} onPress={()=>submitText(lang==='ur'?item.ur:item.en)}
          style={({pressed})=>[styles.suggestion,{backgroundColor:palette.surface,borderColor:palette.border,opacity:pressed?.79:1}]}>
          <Text style={{fontFamily:'Jakarta-Bold',fontSize:12,color:palette.text,flex:1}}>{lang==='ur'?item.ur:item.en}</Text>
          <ArrowRight size={15} color={palette.primary}/>
       </Pressable>)}
      </View>

      {sr.transcript?<Card palette={palette} style={{marginTop:14}}>
        <Text style={{fontSize:11,color:palette.textMuted,fontFamily:'Jakarta-Bold'}}>LAST RECOGNIZED</Text>
        <Text style={{fontSize:15,color:palette.text,marginTop:6}}>{sr.transcript}</Text>
      </Card>:null}

      <View style={styles.sectionRow}>
       <Text style={[styles.sectionTitle,{color:palette.text}]}>{lang==='ur'?'گزشتہ احکام':'Recent commands'}</Text>
       <Pressable accessibilityRole="button" accessibilityLabel="Show available commands"
        onPress={()=>setShowCommands(v=>!v)} style={{padding:8}}>
        <Text style={{fontSize:12,fontFamily:'Jakarta-Bold',color:palette.primary}}>{showCommands?'Hide all':'View all'}</Text></Pressable>
      </View>
      {history.length===0?<View style={[styles.emptyHistory,{borderColor:palette.border,backgroundColor:palette.surface}]}>
       <Sparkles color={palette.primary} size={23}/>
       <Text style={{fontSize:13,color:palette.textSecondary,textAlign:'center',marginTop:9}}>
        {lang==='ur'?'ابھی کوئی حکم نہیں۔ پہلا حکم آزمائیں۔':'Your conversations begin here.'}
       </Text>
      </View>:history.map((item,i)=><View key={item.time+'-'+i} style={[styles.logRow,{backgroundColor:palette.surface,borderColor:palette.border}]}>
         <View style={[styles.logDot,{backgroundColor:item.matched?palette.success:palette.error}]}/>
         <View style={{flex:1}}><Text style={{color:palette.text,fontSize:14,fontFamily:'Jakarta-Bold'}}>{item.text}</Text>
          <Text style={{color:palette.textMuted,fontSize:11,marginTop:4}}>{item.action}</Text></View>
        </View>)}
      {showCommands?<Card palette={palette} style={{marginTop:12}}>
       <Text style={[styles.sectionTitle,{color:palette.text,marginBottom:12}]}>{lang==='ur'?'تمام کمانڈز':'Available commands'}</Text>
       {ALL_COMMAND_PHRASES.map((item,i)=><View key={i} style={[styles.libraryRow,{borderBottomColor:palette.border}]}>
         <Text style={{fontSize:13,color:palette.text,flex:1}}>{lang==='ur'?item.ur:item.en}</Text><ChevronRight color={palette.textMuted} size={16}/>
       </View>)}
      </Card>:null}
      {speaking?<Pressable accessibilityRole="button" accessibilityLabel="Stop speech output" onPress={stopSpeaking}
       style={[styles.stopSpeech,{backgroundColor:palette.primarySoft}]}>
       <Volume2 color={palette.primary} size={18}/><Text style={{color:palette.primary,fontFamily:'Jakarta-Bold'}}>Stop speaking</Text>
      </Pressable>:null}
      <View style={{height:105}}/>
    </ScrollView>
   </SafeAreaView>
  );
}

const styles=StyleSheet.create({
 page:{paddingHorizontal:18,paddingTop:12,paddingBottom:18,maxWidth:690,width:'100%',alignSelf:'center'},
 titleRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:19},
 kicker:{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:1.5},
 title:{fontFamily:'Jakarta-ExtraBold',fontSize:29,lineHeight:38,letterSpacing:-1,marginTop:6},
 subtitle:{fontSize:13,marginTop:3},
 audioIcon:{width:48,height:48,borderRadius:16,alignItems:'center',justifyContent:'center'},
 voiceHero:{borderRadius:29,padding:20,borderWidth:1,borderColor:'#35575B',overflow:'hidden'},
 liveRow:{flexDirection:'row',alignItems:'center',gap:8},
 dot:{width:7,height:7,borderRadius:4},
 liveLabel:{fontFamily:'Jakarta-Bold',fontSize:9,color:'#A9DDCA',letterSpacing:1.6},
 micStage:{alignItems:'center',marginTop:22,marginBottom:27},
 micOuter:{width:158,height:158,borderRadius:80,borderWidth:1,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(128,248,202,.05)'},
 micInner:{width:114,height:114,borderRadius:60,alignItems:'center',justifyContent:'center'},
 micTitle:{fontFamily:'Jakarta-ExtraBold',fontSize:19,color:'#F7FFFD',marginTop:21,textAlign:'center'},
 micCaption:{fontSize:12,lineHeight:19,textAlign:'center',color:'#B9CFD2',marginTop:7,maxWidth:270},
 voiceFooter:{flexDirection:'row',alignItems:'center',gap:10,borderTopWidth:1,borderTopColor:'rgba(169,244,216,.16)',paddingTop:17},
 voiceFooterText:{color:'#B5E8D4',fontFamily:'Jakarta-Bold',fontSize:9,letterSpacing:1.1,flex:1},
 waveBars:{flexDirection:'row',gap:3,alignItems:'center'},waveBar:{backgroundColor:'#9BF2CE',width:3,borderRadius:3},
 notice:{flexDirection:'row',gap:11,alignItems:'flex-start',borderWidth:1,borderRadius:17,padding:15,marginTop:13},
 noticeText:{flex:1,fontSize:12,lineHeight:20},
 sectionRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:23,marginBottom:11},
 sectionTitle:{fontFamily:'Jakarta-ExtraBold',fontSize:17,letterSpacing:-.3},
 commandBox:{flexDirection:'row',alignItems:'center',borderRadius:17,borderWidth:1,paddingLeft:14,paddingRight:6,minHeight:59,gap:9},
 textInput:{flex:1,minWidth:0,fontSize:13,minHeight:53,paddingVertical:12},
 send:{width:46,height:46,borderRadius:13,alignItems:'center',justifyContent:'center'},
 suggestions:{flexDirection:'row',flexWrap:'wrap',gap:9,justifyContent:'space-between'},
 suggestion:{width:'48.5%',flexDirection:'row',alignItems:'center',minHeight:54,borderWidth:1,borderRadius:14,padding:12,gap:5},
 emptyHistory:{alignItems:'center',justifyContent:'center',padding:22,borderWidth:1,borderRadius:18},
 logRow:{flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderRadius:16,padding:15,marginBottom:9},
 logDot:{width:9,height:9,borderRadius:6},libraryRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,paddingVertical:11,borderBottomWidth:1},
 stopSpeech:{flexDirection:'row',alignItems:'center',alignSelf:'center',borderRadius:16,gap:9,paddingHorizontal:16,paddingVertical:12,marginTop:16}
});
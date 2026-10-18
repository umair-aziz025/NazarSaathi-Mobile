import { useCallback, useEffect, useState } from 'react';
import { Linking, PermissionsAndroid, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermissions } from 'expo-camera';
import { Check, Camera, Mic, ShieldCheck, SlidersHorizontal, RefreshCw } from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import type { AppSettings } from '@/lib/types';
import { logUsage } from '@/lib/supabase';

type KeyOption = { value: string; label: string; symbol?: string };

export default function SettingsScreen() {
  const { settings, update, reset, announceLocalized, palette, speaking, stopSpeaking } = useAppSettings();
  const lang = useLang();
  const assistant = useVoiceAssistant();
  const { width } = useWindowDimensions();
  const compact = width < 365;
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphoneGranted, setMicrophoneGranted] = useState(false);

  const refreshMic = useCallback(async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      setMicrophoneGranted(granted);
    }
  }, []);
  useEffect(() => { void refreshMic(); logUsage('settings_view', lang); }, [lang, refreshMic]);

  const choose = <K extends keyof AppSettings,>(key: K, value: AppSettings[K]) => {
    if (settings[key] === value) return;
    update({[key]: value} as Partial<AppSettings>);
    if (key === 'language') {
      announceLocalized(value === 'ur' ? 'Switched to Urdu.' : 'Switched to English.',
        value === 'ur' ? 'اردو منتخب کر لی گئی ہے۔' : 'انگریزی منتخب ہو گئی ہے۔');
    }
  };

  const optionGroup = (name: string, current: string, options: KeyOption[], onChoose: (v: string) => void) => (
    <View style={[styles.group, {borderColor:palette.border,backgroundColor:palette.surface}]} key={name}>
      <Text accessibilityRole="header" style={[styles.groupTitle,{color:palette.text}]}>{name}</Text>
      <View style={styles.chips}>
        {options.map(option => {
          const selected = current === option.value;
          return <Pressable
            key={option.value} accessibilityRole="radio"
            accessibilityState={{selected}}
            accessibilityLabel={option.label}
            onPress={()=>onChoose(option.value)}
            style={({pressed})=>[styles.chip,{
              minWidth: compact ? '46%' : 85,
              flexGrow: 1,
              backgroundColor:selected?palette.primarySoft:palette.background,
              borderColor:selected?palette.primary:palette.border,
              opacity:pressed?.8:1
            }]}>
            <Text numberOfLines={2} style={[styles.chipText,{color:selected?palette.primary:palette.text}]}>
              {option.symbol ? option.symbol + '  ' : ''}{option.label}
            </Text>
            {selected?<Check size={14} color={palette.primary}/>:null}
          </Pressable>;
        })}
      </View>
    </View>
  );

  const toggle = (label: string, detail: string, on: boolean, action: ()=>void) => (
    <Pressable accessibilityRole="switch" accessibilityLabel={label}
      accessibilityState={{checked:on}} onPress={action}
      style={[styles.toggleRow,{borderColor:palette.border,backgroundColor:palette.surface}]}>
      <View style={{flex:1,paddingRight:12}}>
        <Text style={[styles.toggleTitle,{color:palette.text}]}>{label}</Text>
        <Text style={[styles.hint,{color:palette.textSecondary}]}>{detail}</Text>
      </View>
      <View style={[styles.toggleTrack,{backgroundColor:on?palette.primary:palette.border}]}>
        <View style={[styles.toggleKnob,{alignSelf:on?'flex-end':'flex-start'}]}/>
      </View>
    </Pressable>
  );

  return <SafeAreaView style={{flex:1,backgroundColor:palette.background}} edges={['top']}>
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.titleRow}>
        <SlidersHorizontal color={palette.primary} size={25}/>
        <Text accessibilityRole="header" style={[styles.title,{color:palette.text}]}>
          {lang==='ur'?'ترتیبات':'Settings'}
        </Text>
      </View>
      <Text style={[styles.subtitle,{color:palette.textSecondary}]}>
        {lang==='ur'?'آواز، کیمرہ اور فون کی اجازتیں':'Compact controls for speech, vision and permissions'}
      </Text>

      {optionGroup(lang==='ur'?'زبان':'Language',settings.language,[
        {value:'en',label:'English'}, {value:'ur',label:'اردو'}
      ],v=>choose('language',v as AppSettings['language']))}

      {optionGroup(lang==='ur'?'تھیم':'Appearance',settings.theme,[
        {value:'system',label:'Auto'}, {value:'light',label:'Light'}, {value:'dark',label:'Dark'}
      ],v=>choose('theme',v as AppSettings['theme']))}

      {optionGroup(lang==='ur'?'کیمرہ موڈ':'Vision mode',settings.visionMode,[
        {value:'look',label:lang==='ur'?'پہچان':'Detect'},
        {value:'reading',label:lang==='ur'?'پڑھیں':'Read text'}
      ],v=>choose('visionMode',v as AppSettings['visionMode']))}

      {toggle(lang==='ur'?'آواز سے کنٹرول':'Hands-free voice control',
        lang==='ur'?'اجازت کے بعد ایپ کھلی ہونے پر احکام سنیں۔ کہیں سننا بند کرو۔':'Listen for commands while the app is open; pauses during spoken replies. Say stop listening to disable.',
        assistant.running,()=>{if(assistant.running)assistant.stop();else void assistant.start();})}
      {toggle(lang==='ur'?'آواز سے جواب':'Spoken responses',
        lang==='ur'?'فیچر کا نتیجہ آواز سے سنیں':'Audible confirmations and results',
        settings.spokenFeedbackEnabled,()=>choose('spokenFeedbackEnabled',!settings.spokenFeedbackEnabled))}
      {toggle(lang==='ur'?'آواز میں تفصیل':'Spoken descriptions',
        lang==='ur'?'شناخت کے بعد بولیں':'Announce recognized categories',
        settings.narrationEnabled,()=>choose('narrationEnabled',!settings.narrationEnabled))}
      {toggle(lang==='ur'?'خودکار شناخت':'Automatic snapshots',
        lang==='ur'?'آٹھ سیکنڈ بعد فوٹو؛ تصویر جھٹک سکتی ہے':'Every ~8 seconds; may interrupt the camera preview',
        settings.autoScanEnabled,()=>choose('autoScanEnabled',!settings.autoScanEnabled))}

      <View style={[styles.group,{borderColor:palette.border,backgroundColor:palette.surface}]}>
        <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
          <ShieldCheck size={21} color={palette.primary}/>
          <Text accessibilityRole="header" style={[styles.groupTitle,{color:palette.text,marginBottom:0}]}>
            {lang==='ur'?'فون کی اجازتیں':'Device permissions'}
          </Text>
        </View>
        <Text style={[styles.hint,{color:palette.textSecondary,marginTop:8}]}>
          {lang==='ur'?'اجازتیں فون کے سسٹم کے کنٹرول میں ہیں۔':'Android controls access. Voice commands cannot override a denied permission.'}
        </Text>
        <View style={styles.permissionRow}>
          <Camera size={20} color={palette.primary}/>
          <Text style={[styles.permissionName,{color:palette.text}]}>{lang==='ur'?'کیمرہ':'Camera'}</Text>
          <Text style={{color:cameraPermission?.granted?palette.success:palette.warning,fontSize:12}}>
            {cameraPermission?.granted?'Allowed':'Not allowed'}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Request camera access"
            onPress={()=>{void requestCameraPermission();}} style={[styles.permButton,{borderColor:palette.border}]}>
            <Text style={{color:palette.primary,fontWeight:'700'}}>Allow</Text>
          </Pressable>
        </View>
        <View style={styles.permissionRow}>
          <Mic size={20} color={palette.primary}/>
          <Text style={[styles.permissionName,{color:palette.text}]}>{lang==='ur'?'مائیک':'Microphone'}</Text>
          <Text style={{color:microphoneGranted?palette.success:palette.warning,fontSize:12}}>
            {microphoneGranted?'Allowed':'Not allowed'}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Request microphone access"
            onPress={()=>{void (async()=>{
              if(Platform.OS==='android'){
                await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
                await refreshMic();
              }
            })();}} style={[styles.permButton,{borderColor:palette.border}]}>
            <Text style={{color:palette.primary,fontWeight:'700'}}>Allow</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={()=>{void Linking.openSettings();}}
          style={[styles.systemSettings,{backgroundColor:palette.primarySoft}]}>
          <Text style={{color:palette.primary,fontWeight:'700'}}>
            {lang==='ur'?'فون کی اجازتوں کی سیٹنگ کھولیں':'Manage/revoke permissions in Android Settings'}
          </Text>
        </Pressable>
      </View>

      {toggle(lang==='ur'?'آواز بند کریں':'Stop speaking now',
        lang==='ur'?'موجودہ اعلان ختم کریں':'Tap to cancel the current announcement',
        speaking,stopSpeaking)}
      <Pressable accessibilityRole="button"
        onPress={()=>{reset();announceLocalized('Preferences restored.','ترتیبات پہلے جیسی کر دی گئیں۔');}}
        style={[styles.reset,{borderColor:palette.border}]}>
        <RefreshCw size={17} color={palette.text}/>
        <Text style={{color:palette.text,fontWeight:'700'}}>
          {lang==='ur'?'ترتیبات دوبارہ بنائیں':'Reset preferences'}
        </Text>
      </Pressable>
      <Text style={[styles.warning,{color:palette.textSecondary}]}>
        {lang==='ur'
          ? 'یہ ایپ چلنے، ٹریفک یا سڑک پار کرنے کی حفاظتی رہنمائی نہیں دیتی۔'
          : 'Experimental assistance only. Not a walking, road-crossing or obstacle-safety device.'}
      </Text>
    </ScrollView>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  scroll:{paddingHorizontal:16,paddingTop:12,paddingBottom:135,width:'100%',maxWidth:620,alignSelf:'center',gap:10},
  titleRow:{flexDirection:'row',alignItems:'center',gap:10},
  title:{fontFamily:'Jakarta-ExtraBold',fontSize:26},
  subtitle:{fontSize:12,marginBottom:4},
  group:{padding:13,borderRadius:16,borderWidth:1},
  groupTitle:{fontFamily:'Jakarta-Bold',fontSize:15,marginBottom:9},
  chips:{flexDirection:'row',flexWrap:'wrap',gap:7},
  chip:{minHeight:43,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,borderWidth:1,borderRadius:11,paddingHorizontal:9,paddingVertical:8},
  chipText:{fontSize:12,fontFamily:'Jakarta-Bold',textAlign:'center'},
  toggleRow:{borderRadius:15,borderWidth:1,paddingHorizontal:13,paddingVertical:12,flexDirection:'row',alignItems:'center'},
  toggleTitle:{fontSize:14,fontFamily:'Jakarta-Bold'},
  hint:{fontSize:11,lineHeight:17,marginTop:3},
  toggleTrack:{height:26,width:46,borderRadius:14,padding:3,justifyContent:'center'},
  toggleKnob:{height:20,width:20,borderRadius:10,backgroundColor:'#FFFFFF'},
  permissionRow:{flexDirection:'row',gap:8,alignItems:'center',marginTop:13},
  permissionName:{flex:1,fontSize:13,fontFamily:'Jakarta-Bold'},
  permButton:{borderWidth:1,borderRadius:9,paddingHorizontal:9,paddingVertical:7},
  systemSettings:{marginTop:14,padding:12,borderRadius:11,alignItems:'center'},
  reset:{borderWidth:1,borderRadius:14,flexDirection:'row',gap:10,alignItems:'center',justifyContent:'center',minHeight:48},
  warning:{fontSize:11,lineHeight:17,paddingHorizontal:5}
});

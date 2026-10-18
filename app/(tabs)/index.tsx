import { useEffect } from 'react';
import { ScrollView, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowRight, ArrowUpRight, AudioLines, BookOpenText, Camera, Check,
  ChevronRight, Compass, Ear, Eye, Fingerprint, Globe2, Headphones,
  Mic2, ScanEye, Settings2, ShieldCheck, Sparkles, Waves
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { VisionOrb } from '@/components/VisionOrb';
import { Card } from '@/components/Card';
import { SPACING, RADIUS } from '@/lib/theme';
import { haptic } from '@/lib/haptics';
import { logUsage } from '@/lib/supabase';

export default function HomeScreen() {
 const { palette, speaking, announceLocalized, settings }=useAppSettings();
 const lang=useLang(), router=useRouter();
 const { width }=useWindowDimensions();
 const compact=width<375;
 useEffect(()=>{logUsage('home_view',lang);},[lang]);
 const features=[
  {route:'/vision' as const,Icon:ScanEye,label:lang==='ur'?'لائیو کیمرہ':'Vision studio',
    detail:lang==='ur'?'کیمرہ دیکھیں، فریم لیں':'Explore your camera',tone:'#DDF8ED',color:'#087967',count:'01'},
  {route:'/voice' as const,Icon:AudioLines,label:lang==='ur'?'آواز ساتھی':'Voice companion',
    detail:lang==='ur'?'سنیں اور بات کریں':'Speak, listen, connect',tone:'#EEE9FF',color:'#6550BD',count:'02'},
  {route:'/checkpoints' as const,Icon:Compass,label:lang==='ur'?'چیک پوائنٹس':'Checkpoints',
    detail:lang==='ur'?'ڈیمو راستے دریافت کریں':'Explore demo locations',tone:'#FFF1DF',color:'#B77331',count:'03'},
  {route:'/settings' as const,Icon:Settings2,label:lang==='ur'?'ترتیبات':'Personalize',
    detail:lang==='ur'?'اپنا تجربہ بدلیں':'Make it your own',tone:'#E4F1FF',color:'#336BB0',count:'04'},
 ];
 return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:palette.background}}>
 <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.page}>
   <View style={styles.brandRow}>
     <View style={styles.brand}>
       <View style={[styles.brandIcon,{backgroundColor:palette.primarySoft}]}><ScanEye color={palette.primary} size={22} strokeWidth={2}/></View>
       <View><Text style={[styles.brandName,{color:palette.text}]}>Nazar<Text style={{color:palette.primary}}>Saathi</Text></Text>
         <Text style={[styles.brandEyebrow,{color:palette.textMuted}]}>VISION THAT SPEAKS</Text></View>
     </View>
     <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'زبان اور ترتیبات':'Language and settings'}
       onPress={()=>{haptic('light');router.push('/settings');}}
       style={({pressed})=>[styles.languageButton,{borderColor:palette.border,backgroundColor:palette.surface,opacity:pressed?.75:1}]}>
       <Globe2 color={palette.primary} size={17}/><Text style={[styles.languageText,{color:palette.text}]}>{lang==='ur'?'اردو':'EN'}</Text>
     </Pressable>
   </View>

   <LinearGradient colors={['#123D42','#101F34','#0B1427']} locations={[0,.53,1]} style={styles.hero}>
     <View pointerEvents="none" style={styles.cornerGlow} />
     <View style={styles.eyebrowRow}><View style={styles.onlineDot}/><Text style={styles.eyebrow}>YOUR ACCESSIBILITY COMPANION</Text><Sparkles color="#AEF9D6" size={14}/></View>
     <VisionOrb size={compact?151:174}/>
     <Text style={styles.heroTitle}>
       {lang==='ur'?'دیکھیں، سنیں، سمجھیں۔':'See beyond sight.\n'}{lang==='ur'?'':'Hear the '}
       {lang==='ur'?null:<Text style={styles.heroAccent}>world.</Text>}
     </Text>
     <Text style={styles.heroBody}>{lang==='ur'?'ایک ایسا تجربہ جو آپ کی زبان بولتا ہے۔ آواز اور کیمرے کے ساتھ دریافت کریں۔':'A calmer, more human way to explore your surroundings. Built for your voice, your language, your pace.'}</Text>
     <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'کیمرہ کھولیں':'Open camera studio'}
       onPress={()=>{haptic('medium');router.push('/vision');}}
       style={({pressed})=>[styles.heroCTA,{opacity:pressed?.85:1,transform:[{scale:pressed?.99:1}]}]}>
       <View style={styles.ctaSymbol}><Camera color="#0C5145" size={22} strokeWidth={2.3}/></View>
       <View style={{flex:1}}><Text style={styles.heroCTAText}>{lang==='ur'?'کیمرہ کھولیں':'Explore vision'}</Text><Text style={styles.heroCTASub}>{lang==='ur'?'لائیو کیمرہ':'Open camera studio'}</Text></View>
       <ArrowUpRight color="#0D5043" size={23} strokeWidth={2}/>
     </Pressable>
     <View style={styles.heroFooter}><View style={styles.statusChip}><Waves color="#91EED0" size={15}/><Text style={styles.statusChipText}>{lang==='ur'?'آواز کی سہولت':'VOICE-FIRST DESIGN'}</Text></View>
       <Text style={styles.version}>NAZAR / 01</Text></View>
   </LinearGradient>

   <View style={styles.sectionRow}>
    <View><Text style={[styles.sectionEyebrow,{color:palette.primary}]}>THE EXPERIENCE</Text>
      <Text style={[styles.sectionTitle,{color:palette.text}]}>{lang==='ur'?'آپ کیا کرنا چاہتے ہیں؟':'Explore your toolkit'}</Text></View>
    <View style={[styles.sectionIcon,{backgroundColor:palette.primarySoft}]}><ArrowRight color={palette.primary} size={19}/></View>
   </View>

   <View style={styles.grid}>
    {features.map((feature)=>{
      const Icon=feature.Icon;
      return <Pressable key={feature.route} accessibilityRole="button"
        accessibilityLabel={feature.label+', '+feature.detail}
        onPress={()=>{haptic('light');router.push(feature.route);}}
        style={({pressed})=>[styles.tile,{width:compact?'100%':'48.1%',backgroundColor:palette.surface,borderColor:palette.border,
          opacity:pressed?.82:1,transform:[{scale:pressed?.985:1}],
          shadowColor:palette.shadowColor,shadowOpacity:palette.shadowOpacity,shadowRadius:16,
          shadowOffset:{width:0,height:7},elevation:2}]}>
        <View style={styles.tileTop}><View style={[styles.tileIcon,{backgroundColor:feature.tone}]}><Icon size={25} strokeWidth={1.9} color={feature.color}/></View>
          <ArrowUpRight color={palette.textMuted} size={19}/></View>
        <Text style={[styles.tileTitle,{color:palette.text}]}>{feature.label}</Text>
        <Text style={[styles.tileDetail,{color:palette.textSecondary}]}>{feature.detail}</Text>
        <View style={[styles.tileRule,{backgroundColor:palette.borderSoft}]}/>
        <Text style={[styles.tileCounter,{color:palette.textMuted}]}>{feature.count} / 04</Text>
      </Pressable>;
    })}
   </View>

   <Card palette={palette} style={{marginTop:21,padding:16}}>
      <View style={styles.assistantRow}>
       <View style={[styles.assistantIcon,{backgroundColor:palette.primarySoft}]}><Headphones color={palette.primary} size={24}/></View>
       <View style={{flex:1,minWidth:0}}>
        <Text style={[styles.assistantTitle,{color:palette.text}]}>{lang==='ur'?'اپنی زبان میں':'Your voice. Your way.'}</Text>
        <Text style={[styles.assistantCaption,{color:palette.textSecondary}]}>{lang==='ur'?'اردو اور انگریزی سپیچ آؤٹ پٹ':'English + Urdu spoken feedback'}</Text>
       </View>
       <Pressable accessibilityRole="button" accessibilityLabel={lang==='ur'?'تعارف سنیں':'Hear a spoken introduction'} onPress={()=>{
        haptic('light');announceLocalized('Welcome to NazarSaathi. Explore camera, voice, settings and demonstration checkpoints.',
        'نظر ساتھی میں خوش آمدید۔ کیمرہ، آواز، ترتیبات اور ڈیمو چیک پوائنٹس دریافت کریں۔');
       }} style={[styles.playBtn,{backgroundColor:palette.primary}]}><Headphones size={20} color={palette.primary==='#8CF4D1'?'#07332B':'#FFFFFF'}/></Pressable>
      </View>
   </Card>

   <View style={[styles.safety,{borderColor:palette.border}]}>
    <ShieldCheck size={19} color={palette.primary}/>
    <Text style={[styles.safetyText,{color:palette.textSecondary}]}>
     {lang==='ur'?'ابتدائی نمونہ: محفوظ راستہ یا رکاوٹوں کی ضمانت نہیں دیتا۔':'Research prototype · Android ML Kit detects broad categories using sampled frames. Not a mobility or obstacle-safety device.'}
    </Text>
   </View>
   <View style={{height:120}}/>
 </ScrollView>
 </SafeAreaView>;
}
const styles=StyleSheet.create({
 page:{paddingHorizontal:19,paddingTop:13,paddingBottom:28,maxWidth:760,width:'100%',alignSelf:'center'},
 brandRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:21},
 brand:{flexDirection:'row',alignItems:'center',gap:10},
 brandIcon:{width:43,height:43,borderRadius:15,alignItems:'center',justifyContent:'center'},
 brandName:{fontFamily:'Jakarta-ExtraBold',fontSize:21,lineHeight:24,letterSpacing:-.9},
 brandEyebrow:{fontFamily:'Jakarta-Bold',letterSpacing:2.1,fontSize:8,marginTop:2},
 languageButton:{flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderRadius:15,paddingHorizontal:13,minHeight:43},
 languageText:{fontSize:12,fontFamily:'Jakarta-Bold'},
 hero:{borderRadius:31,paddingTop:18,paddingHorizontal:20,paddingBottom:19,overflow:'hidden',position:'relative',borderWidth:1,borderColor:'rgba(158,237,220,.28)',shadowColor:'#18494A',shadowOpacity:.19,shadowRadius:23,shadowOffset:{width:0,height:14},elevation:7},
 cornerGlow:{position:'absolute',width:245,height:245,borderRadius:150,backgroundColor:'rgba(73,224,179,.09)',top:-70,right:-95},
 eyebrowRow:{flexDirection:'row',alignItems:'center',gap:8,justifyContent:'center',marginBottom:3},
 onlineDot:{height:6,width:6,borderRadius:3,backgroundColor:'#9DFFDB'},
 eyebrow:{color:'#B8EADB',fontSize:9,fontFamily:'Jakarta-Bold',letterSpacing:1.55},
 heroTitle:{fontFamily:'Jakarta-ExtraBold',color:'#F7FFFD',fontSize:31,lineHeight:39,letterSpacing:-1.3,textAlign:'center',marginTop:-4},
 heroAccent:{color:'#9EF7D0'},
 heroBody:{fontFamily:'Jakarta-Regular',color:'#BAD3D4',fontSize:13,lineHeight:22,textAlign:'center',marginTop:10,marginBottom:20},
 heroCTA:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:13,minHeight:66,borderRadius:19,backgroundColor:'#A2F3D2'},
 ctaSymbol:{height:43,width:43,borderRadius:13,backgroundColor:'#D8FFEB',alignItems:'center',justifyContent:'center'},
 heroCTAText:{fontFamily:'Jakarta-ExtraBold',fontSize:16,color:'#093F37'},
 heroCTASub:{fontFamily:'Jakarta-Medium',fontSize:11,color:'#28665A',marginTop:2},
 heroFooter:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:18},
 statusChip:{flexDirection:'row',alignItems:'center',gap:7},
 statusChipText:{fontFamily:'Jakarta-Bold',fontSize:9,letterSpacing:1.05,color:'#A5EBCF'},
 version:{fontFamily:'Jakarta-Medium',fontSize:10,letterSpacing:1.2,color:'#729B9D'},
 sectionRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',marginTop:29,marginBottom:17},
 sectionEyebrow:{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:2.1},
 sectionTitle:{fontFamily:'Jakarta-ExtraBold',fontSize:22,lineHeight:29,letterSpacing:-.8,marginTop:5},
 sectionIcon:{width:36,height:36,borderRadius:13,alignItems:'center',justifyContent:'center'},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:12},
 tile:{borderRadius:23,borderWidth:1,padding:16,minHeight:190},
 tileTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start'},
 tileIcon:{height:49,width:49,borderRadius:16,alignItems:'center',justifyContent:'center'},
 tileTitle:{fontFamily:'Jakarta-ExtraBold',fontSize:16,lineHeight:22,letterSpacing:-.3,marginTop:17},
 tileDetail:{fontFamily:'Jakarta-Regular',fontSize:12,lineHeight:18,marginTop:3,minHeight:34},
 tileRule:{height:1,marginTop:13,marginBottom:7},
 tileCounter:{fontSize:10,fontFamily:'Jakarta-Bold',letterSpacing:1.2},
 assistantRow:{flexDirection:'row',gap:12,alignItems:'center'},
 assistantIcon:{width:48,height:48,borderRadius:16,alignItems:'center',justifyContent:'center'},
 assistantTitle:{fontFamily:'Jakarta-Bold',fontSize:15},
 assistantCaption:{fontSize:12,lineHeight:19,marginTop:3},
 playBtn:{width:45,height:45,borderRadius:15,alignItems:'center',justifyContent:'center'},
 safety:{flexDirection:'row',gap:10,borderTopWidth:1,alignItems:'flex-start',marginTop:20,paddingVertical:15},
 safetyText:{fontSize:11,lineHeight:18,flex:1}
});
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, ScanEye, AudioLines, Compass, SlidersHorizontal } from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { t } from '@/lib/i18n';

export default function TabLayout(){
  const {settings,loaded,palette}=useAppSettings();
  const lang=useLang();
  const insets=useSafeAreaInsets();
  if(!loaded)return null;
  if(!settings.onboarded || !settings.permissionsOnboarded)return <Redirect href="/onboarding"/>;
  const items=[
    {name:'index',title:t('home',lang),icon:Home},
    {name:'vision',title:t('vision',lang),icon:ScanEye},
    {name:'voice',title:t('voice',lang),icon:AudioLines},
    {name:'checkpoints',title:lang==='ur'?'راستے':'Places',icon:Compass},
    {name:'settings',title:t('settings',lang),icon:SlidersHorizontal}
  ] as const;
  return <Tabs
    screenOptions={{
      headerShown:false,
      tabBarHideOnKeyboard:true,
      tabBarActiveTintColor:palette.primary,
      tabBarInactiveTintColor:palette.textMuted,
      tabBarStyle:{
        position:'absolute',
        left:14,right:14,bottom:Math.max(12,insets.bottom>0?insets.bottom-7:12),
        height:70,
        borderRadius:24,
        borderTopWidth:1,borderWidth:1,borderColor:palette.border,
        backgroundColor:palette.surface,
        shadowColor:palette.shadowColor,shadowOpacity:.16,shadowRadius:22,
        shadowOffset:{width:0,height:7},elevation:12,
        paddingTop:7,paddingBottom:6,
        overflow:'hidden'
      },
      tabBarItemStyle:{borderRadius:17,paddingHorizontal:0},
      tabBarLabelStyle:{fontSize:10,fontFamily:'Jakarta-Bold',marginTop:3},
      tabBarIconStyle:{marginTop:1},
      tabBarAllowFontScaling:true
    }}
  >
    {items.map(item=><Tabs.Screen key={item.name} name={item.name} options={{
      title:item.title,
      tabBarAccessibilityLabel:item.title,
      tabBarIcon:({color,focused})=><item.icon size={focused?24:22} color={color} strokeWidth={focused?2.5:1.95}/>
    }}/>)}
  </Tabs>;
}
import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Palette, RADIUS, SPACING } from '../lib/theme';
import { haptic } from '../lib/haptics';

type Props = {
  palette: Palette; onPress: () => void; children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg'; disabled?: boolean;
  style?: StyleProp<ViewStyle>; icon?: ReactNode;
  accessibilityLabel?: string;
};
export function Button({palette,onPress,children,variant='primary',size='md',disabled,style,icon,accessibilityLabel}: Props) {
  const solid=variant!=='ghost';
  const bg=variant==='primary'?palette.primary:variant==='secondary'?palette.secondary:variant==='danger'?palette.error:palette.surface;
  const fg=solid?(variant==='primary' && palette.primary==='#8CF4D1'?'#092C28':'#FFFFFF'):palette.text;
  return <Pressable
    accessibilityRole="button" accessibilityLabel={accessibilityLabel}
    accessibilityState={{disabled:!!disabled}}
    disabled={disabled}
    onPress={()=>{haptic('light');onPress();}}
    style={({pressed})=>[styles.base,{
      backgroundColor:bg,borderColor:solid?bg:palette.border,
      minHeight:size==='lg'?58:50,
      paddingVertical:size==='lg'?15:12,
      paddingHorizontal:size==='lg'?23:17,
      opacity:disabled?.48:pressed?.83:1,
      shadowColor:palette.shadowColor,
      shadowOpacity:variant==='primary'?0.11:0,
      shadowRadius:13,shadowOffset:{width:0,height:7},elevation:variant==='primary'?3:0
    },style]}
  >
    {icon?<View style={styles.icon}>{icon}</View>:null}
    <Text style={{color:fg,fontFamily:'Jakarta-Bold',fontSize:size==='lg'?16:14,lineHeight:22,textAlign:'center',flexShrink:1}}>
      {children}
    </Text>
  </Pressable>;
}
const styles=StyleSheet.create({
  base:{borderRadius:RADIUS.md,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:SPACING.sm,borderWidth:1},
  icon:{alignItems:'center',justifyContent:'center'}
});
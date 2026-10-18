import { ReactNode } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Palette, SPACING } from '../lib/theme';
type Props={palette:Palette;title?:string;children?:ReactNode;icon?:ReactNode;right?:ReactNode};
export function SectionHeader({palette,title,children,icon,right}:Props){
return <View style={styles.root}>
 <View style={styles.label}>{icon?<View style={{marginRight:9}}>{icon}</View>:null}
  {title?<Text style={{fontSize:18,lineHeight:26,fontFamily:'Jakarta-Bold',color:palette.text,flexShrink:1}}>{title}</Text>:null}
 </View>{children}{right}
</View>;
}
const styles=StyleSheet.create({root:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:SPACING.md,gap:8},label:{flexDirection:'row',alignItems:'center',flexShrink:1}});
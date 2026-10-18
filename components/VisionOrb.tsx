import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScanEye, Sparkles } from 'lucide-react-native';

/** Purely decorative animated optical mark; never exposes extra screen-reader controls. */
export function VisionOrb({ size = 192 }: { size?: number }) {
  const travel = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let running: Animated.CompositeAnimation | undefined;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!active || reduced) return;
      running = Animated.loop(Animated.sequence([
        Animated.timing(travel, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(travel, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ]));
      running.start();
    }).catch(() => {});
    return () => { active = false; running?.stop(); };
  }, [travel]);
  const scale=travel.interpolate({inputRange:[0,1],outputRange:[1,1.075]});
  const glow=travel.interpolate({inputRange:[0,1],outputRange:[.45,.9]});
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[styles.shell,{width:size,height:size}]}>
      <Animated.View style={[styles.outer,{width:size-1,height:size-1,borderRadius:size/2,transform:[{scale}],opacity:glow}]}/>
      <View style={[styles.orbit,{width:size*.78,height:size*.78,borderRadius:size*.39}]} />
      <View style={[styles.inner,{width:size*.58,height:size*.58,borderRadius:size*.29}]}>
        <LinearGradient colors={['#238A7E','#103C50','#0E213D']} style={StyleSheet.absoluteFillObject} start={{x:0,y:0}} end={{x:1,y:1}} />
        <ScanEye color="#C9FFF0" size={size*.29} strokeWidth={1.3} />
        <View style={styles.spark}><Sparkles color="#AFFFE3" size={size*.09}/></View>
      </View>
      <View style={[styles.dot,{top:size*.13,left:size*.19}]}/>
      <View style={[styles.dot,{bottom:size*.16,right:size*.14,width:5,height:5}]}/>
      <View style={[styles.dot,{top:size*.23,right:size*.11,width:4,height:4}]}/>
    </View>
  );
}
const styles=StyleSheet.create({
 shell:{justifyContent:'center',alignItems:'center',alignSelf:'center',position:'relative'},
 outer:{position:'absolute',borderWidth:1,borderColor:'#7CF4D2',backgroundColor:'rgba(29,167,143,0.06)',shadowColor:'#62E8CC',shadowOpacity:.52,shadowRadius:27},
 orbit:{position:'absolute',borderColor:'rgba(163,255,228,.36)',borderWidth:1,borderStyle:'dashed'},
 inner:{borderWidth:1,borderColor:'rgba(173,255,229,.5)',overflow:'hidden',alignItems:'center',justifyContent:'center',shadowColor:'#6AF5D8',shadowOpacity:.33,shadowRadius:28,elevation:7},
 spark:{position:'absolute',top:13,right:13},
 dot:{position:'absolute',height:7,width:7,backgroundColor:'#9EFFE2',borderRadius:9,shadowColor:'#6FFADC',shadowOpacity:.9,shadowRadius:12}
});
// Custom 404 page (React Native + react-native-svg only, no HTML)
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Ionicons } from '@expo/vector-icons'
import { C, IMG, shadow } from './theme'
import { SUPPORT_EMAIL } from './data'

// Illustration: a game controller with its cable unplugged, floating in space
function Illustration() {
  return (
    <Svg width={300} height={190} viewBox="0 0 300 190">
      <Defs>
        <LinearGradient id="body" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#1d6bff" />
          <Stop offset="1" stopColor="#0a3aa8" />
        </LinearGradient>
        <LinearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#29b6f6" stopOpacity="0.35" />
          <Stop offset="1" stopColor="#29b6f6" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Circle cx="150" cy="95" r="88" fill="url(#glow)" />
      <Circle cx="150" cy="95" r="88" fill="none" stroke="#cfe0fb" strokeWidth="1.5" strokeDasharray="4 6" />
      {/* stars */}
      <G fill="#29b6f6">
        <Circle cx="38" cy="40" r="3" /><Circle cx="268" cy="52" r="2.5" /><Circle cx="52" cy="150" r="2" />
        <Circle cx="252" cy="140" r="3.5" /><Circle cx="92" cy="18" r="2" /><Circle cx="214" cy="20" r="2" />
      </G>
      <G fill="#0a4fd6" opacity="0.5">
        <Rect x="20" y="92" width="8" height="8" rx="2" rotation="45" origin="24, 96" />
        <Rect x="276" y="98" width="8" height="8" rx="2" rotation="45" origin="280, 102" />
      </G>
      {/* controller */}
      <G rotation="-8" origin="150, 95">
        <Path d="M96 70c10-14 28-18 40-18h28c12 0 30 4 40 18 12 17 22 48 18 66-3 12-14 16-24 10l-18-14c-6-5-12-7-18-7h-26c-6 0-12 2-18 7l-18 14c-10 6-21 2-24-10-4-18 6-49 18-66z" fill="#0b1f4d" opacity="0.12" transform="translate(4 8)" />
        <Path d="M96 70c10-14 28-18 40-18h28c12 0 30 4 40 18 12 17 22 48 18 66-3 12-14 16-24 10l-18-14c-6-5-12-7-18-7h-26c-6 0-12 2-18 7l-18 14c-10 6-21 2-24-10-4-18 6-49 18-66z" fill="url(#body)" />
        {/* d-pad */}
        <Rect x="112" y="82" width="26" height="8" rx="3" fill="#fff" />
        <Rect x="121" y="73" width="8" height="26" rx="3" fill="#fff" />
        {/* buttons */}
        <Circle cx="184" cy="78" r="5.5" fill="#29b6f6" />
        <Circle cx="198" cy="90" r="5.5" fill="#ffd54f" />
        <Circle cx="170" cy="90" r="5.5" fill="#ef5350" />
        <Circle cx="184" cy="102" r="5.5" fill="#66bb6a" />
        {/* sticks */}
        <Circle cx="132" cy="112" r="9" fill="#082a78" /><Circle cx="132" cy="112" r="5" fill="#1d6bff" />
        <Circle cx="168" cy="112" r="9" fill="#082a78" /><Circle cx="168" cy="112" r="5" fill="#1d6bff" />
        {/* top shine */}
        <Path d="M122 62c8-6 18-8 28-8s20 2 28 8" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      </G>
      {/* broken cable */}
      <Path d="M150 52c0-16-6-24-14-30" fill="none" stroke="#0b1f4d" strokeWidth="4" strokeLinecap="round" />
      <Path d="M122 12l10 8-4 6-10-8z" fill="#5b6b8c" />
      <Path d="M143 6l3 6M151 2l1 7M135 3l5 5" stroke="#f5a524" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  )
}

export function NotFound({ navigation }) {
  const float = useRef(new Animated.Value(0)).current
  const fade = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }).start()
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [float, fade])

  const go = (name) => navigation.reset({ index: 0, routes: [{ name: 'Tabs', params: { screen: name } }] })
  const back = () => (navigation.canGoBack() ? navigation.goBack() : go('Home'))
  const path = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.pathname : ''

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={[s.wrap, { opacity: fade }]}>
          <View style={s.logoBox}><Image source={IMG.logo} style={{ width: 120, height: 64 }} resizeMode="contain" /></View>

          <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }}>
            <Illustration />
          </Animated.View>

          <Text style={s.code}>404</Text>
          <Text style={s.title}>Oops! Page not found</Text>
          <Text style={s.text}>The page you are looking for does not exist, was moved or the link is incorrect.</Text>

          {path && path !== '/' ? (
            <View style={s.pathBox}>
              <Ionicons name="link-outline" size={14} color={C.muted} />
              <Text style={s.pathT} numberOfLines={1}>{path}</Text>
            </View>
          ) : null}

          <View style={s.btns}>
            <Pressable style={({ pressed }) => [s.btn, s.primary, pressed && { opacity: 0.85 }]} onPress={() => go('Home')}>
              <Ionicons name="home" size={18} color="#fff" />
              <Text style={[s.btnT, { color: '#fff' }]}>Back to Home</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [s.btn, s.ghost, pressed && { opacity: 0.85 }]} onPress={() => go('Games')}>
              <Ionicons name="game-controller-outline" size={18} color={C.p} />
              <Text style={[s.btnT, { color: C.p }]}>Browse Games</Text>
            </Pressable>
          </View>

          <Pressable onPress={back} hitSlop={8} style={s.goBack}>
            <Ionicons name="arrow-back" size={16} color={C.muted} />
            <Text style={s.goBackT}>Go back to previous page</Text>
          </Pressable>

          <Text style={s.help}>
            Need help?{' '}
            <Text style={{ color: C.p, fontWeight: '800' }} onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL).catch(() => {})}>Contact support</Text>
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default NotFound

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  wrap: { width: '100%', maxWidth: 420, alignItems: 'center' },
  logoBox: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, backgroundColor: C.navy, marginBottom: 14, ...shadow },
  code: { fontSize: 72, fontWeight: '900', color: C.p, letterSpacing: 4, lineHeight: 80, marginTop: 2 },
  title: { fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 2, textAlign: 'center' },
  text: { fontSize: 14, color: C.muted, marginTop: 8, textAlign: 'center', lineHeight: 21, maxWidth: 320 },
  pathBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, maxWidth: '100%', backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 },
  pathT: { color: C.muted, fontSize: 12.5, flexShrink: 1 },
  btns: { width: '100%', gap: 10, marginTop: 22 },
  btn: { flexDirection: 'row', gap: 8, minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: C.p },
  ghost: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  btnT: { fontWeight: '800', fontSize: 15 },
  goBack: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18 },
  goBackT: { color: C.muted, fontWeight: '700', fontSize: 13 },
  help: { color: C.muted, fontSize: 13, marginTop: 14 },
})

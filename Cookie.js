import React, { useEffect, useRef, useState } from 'react'
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { C, shadow } from './theme'

const KEY = 'hg_cookie_consent'
let value = null
let loaded = false
const subs = new Set()
const emit = () => subs.forEach((f) => f())

export async function loadConsent() {
  try {
    value = await AsyncStorage.getItem(KEY)
  } catch (e) {}
  loaded = true
  emit()
}

export async function setConsent(v) {
  value = v
  emit()
  try {
    if (v) await AsyncStorage.setItem(KEY, v)
    else await AsyncStorage.removeItem(KEY)
  } catch (e) {}
}

export function useConsent() {
  const [state, setState] = useState({ v: value, loaded })
  useEffect(() => {
    const f = () => setState({ v: value, loaded })
    subs.add(f)
    f()
    return () => subs.delete(f)
  }, [])
  return state
}

export function CookieBanner({ onPolicy }) {
  const { v, loaded: ready } = useConsent()
  const [wait, setWait] = useState(true)
  const a = useRef(new Animated.Value(0)).current
  const insets = useSafeAreaInsets()

  useEffect(() => {
    const t = setTimeout(() => setWait(false), 700)
    return () => clearTimeout(t)
  }, [])

  const visible = ready && !v && !wait
  useEffect(() => {
    if (visible) Animated.timing(a, { toValue: 1, duration: 420, useNativeDriver: Platform.OS !== 'web' }).start()
    else a.setValue(0)
  }, [visible, a])

  if (!visible) return null

  return (
    <Animated.View
      style={[s.wrap, { paddingBottom: 12 + insets.bottom, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}
    >
      <View style={s.card}>
        <View style={s.head}>
          <View style={s.ico}><Ionicons name="shield-checkmark-outline" size={20} color={C.p} /></View>
          <Text style={s.title}>We value your privacy</Text>
        </View>
        <Text style={s.text}>
          We use cookies and local storage to keep the app working, remember your preferences and improve your experience. Read our{' '}
          <Text style={s.link} onPress={onPolicy}>Cookie Policy</Text>.
        </Text>
        <View style={s.btns}>
          <Pressable style={[s.btn, s.ghost]} onPress={() => setConsent('essential')}>
            <Text style={[s.btnT, { color: C.ink }]}>Decline</Text>
          </Pressable>
          <Pressable style={[s.btn, s.primary]} onPress={() => setConsent('all')}>
            <Text style={[s.btnT, { color: '#fff' }]}>Allow all</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  )
}

const SECTIONS = [
  ['1. What are cookies?', 'Cookies and similar technologies (such as local storage) are small pieces of data saved on your device when you use our website or app. They help it work properly and remember your choices.'],
  ['2. How Heritage Gaming Cafe uses them', 'Essential: keep the app working, such as your bookings and profile on this device. These cannot be switched off.\n\nPreferences: remember your settings and your cookie choice.\n\nAnalytics: only used if you tap "Allow all", to understand which pages are popular. We currently do not run advertising or cross-site tracking cookies.'],
  ['3. Third-party services', 'When you choose Google sign-in or pay through a UPI app, those providers may set their own cookies under their own policies. We do not control them.'],
]

export function CookiePolicy() {
  const { v } = useConsent()
  const label = v === 'all' ? 'All cookies allowed' : v === 'essential' ? 'Only essential cookies' : 'No choice made yet'
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={s.h1}>Cookie Policy</Text>
      <Text style={s.muted}>Last updated: November 27, 2026</Text>
      {SECTIONS.map(([t, p]) => (
        <View key={t} style={s.sec}>
          <Text style={s.h2}>{t}</Text>
          <Text style={s.p}>{p}</Text>
        </View>
      ))}
      <View style={s.sec}>
        <Text style={s.h2}>4. Your choices</Text>
        <Text style={s.p}>You can change your choice at any time below, or clear app data in your device or browser settings. Blocking essential storage may stop bookings from working.</Text>
        <View style={s.status}>
          <Text style={{ color: C.muted, fontSize: 12 }}>Current choice</Text>
          <Text style={{ color: C.ink, fontWeight: '700', fontSize: 12 }}>{label}</Text>
        </View>
        <View style={s.btns}>
          <Pressable style={[s.btn, s.ghost]} onPress={() => setConsent('essential')}>
            <Text style={[s.btnT, { color: C.ink }]}>Essential only</Text>
          </Pressable>
          <Pressable style={[s.btn, s.primary]} onPress={() => setConsent('all')}>
            <Text style={[s.btnT, { color: '#fff' }]}>Allow all</Text>
          </Pressable>
        </View>
      </View>
      <View style={s.sec}>
        <Text style={s.h2}>5. Contact</Text>
        <Text style={s.p}>Questions about this policy? Email legal@tgrdigitalagency.online.</Text>
      </View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, zIndex: 100 },
  card: { backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.line, padding: 16, ...shadow, shadowOpacity: 0.3, shadowOffset: { width: 0, height: -8 } },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ico: { width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(10,79,214,0.1)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '800', color: C.ink },
  text: { marginTop: 8, fontSize: 12.5, lineHeight: 19, color: C.muted },
  link: { color: C.p, fontWeight: '700' },
  btns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: C.p },
  ghost: { borderWidth: 1, borderColor: C.line },
  btnT: { fontWeight: '700', fontSize: 13 },
  h1: { fontSize: 24, fontWeight: '800', color: C.ink },
  muted: { fontSize: 12, color: C.muted, marginTop: 2, marginBottom: 4 },
  sec: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginTop: 12, ...shadow },
  h2: { fontSize: 15, fontWeight: '800', color: C.ink, marginBottom: 6 },
  p: { fontSize: 13, lineHeight: 20, color: C.muted },
  status: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, padding: 10, borderRadius: 12, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line },
})

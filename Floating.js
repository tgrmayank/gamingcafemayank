// Floating help button (shows on every screen). Tap -> panel opens with Call + WhatsApp (ready messages for the cafe)
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { C } from './theme'
import { useApp } from './store'

export const CAFE_PHONE = '918941801033' // WhatsApp format (country code + number)
export const CAFE_PHONE_SHOW = '+91 89418 01033'
export const WA_GREEN = '#25D366'

// Ready-made WhatsApp messages
const QUICK = [
  { icon: 'calendar-outline', label: 'Book a slot', msg: 'Hi Heritage Gaming Cafe! I want to book a gaming slot. Please tell me the available timings.' },
  { icon: 'game-controller-outline', label: 'PS5 / Console availability', msg: 'Hi! Is a PS5 / console free today? What are the rates per hour?' },
  { icon: 'people-outline', label: 'Group / Birthday / Tournament', msg: 'Hi! I want to know about group booking, birthday party or tournament at your gaming cafe.' },
  { icon: 'card-outline', label: 'Payment or booking help', msg: 'Hi! I need help with my booking / payment.' },
  { icon: 'gift-outline', label: 'Offers & coupons', msg: 'Hi! Please share the current offers and coupons.' },
]

export function waLink(msg) {
  return 'https://wa.me/' + CAFE_PHONE + '?text=' + encodeURIComponent(msg)
}

export function openWhatsApp(msg) {
  const url = waLink(msg)
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.open(url, '_blank')
    return
  }
  Linking.openURL(url).catch(() => {})
}

export function callCafe() {
  Linking.openURL('tel:+' + CAFE_PHONE).catch(() => {})
}

export function FloatingHelp({ navRef }) {
  const app = useApp()
  const insets = useSafeAreaInsets()
  const [open, setOpen] = useState(false)
  const anim = useRef(new Animated.Value(0)).current
  const pulse = useRef(new Animated.Value(0)).current
  const native = Platform.OS !== 'web'

  useEffect(() => {
    Animated.timing(anim, { toValue: open ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: native }).start()
  }, [open])

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: native }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [])

  const who = app.name ? '\n\n(Name: ' + app.name + (app.phone ? ', Mobile: +91 ' + app.phone : '') + ')' : ''
  const send = (msg) => { setOpen(false); openWhatsApp(msg + who) }
  const raise = () => {
    setOpen(false)
    if (!navRef || !navRef.current) return
    navRef.current.navigate(app.loggedIn ? 'RaiseTicket' : 'Login')
  }

  const bottom = insets.bottom + 96
  const ring = { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] }
  const panel = { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }

  return (
    <View style={s.root} pointerEvents="box-none">
      {open ? <Pressable style={s.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Close help" /> : null}

      {open ? (
        <Animated.View style={[s.panel, { bottom: bottom + 66, right: 14 }, panel]}>
          <View style={s.head}>
            <View style={s.headIc}><Ionicons name="logo-whatsapp" size={22} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.headT}>Heritage Gaming Cafe</Text>
              <Text style={s.headS}>Usually replies in a few minutes</Text>
            </View>
            <Pressable onPress={() => setOpen(false)} hitSlop={10}><Ionicons name="close" size={22} color="#fff" /></Pressable>
          </View>

          <View style={s.body}>
            <Text style={s.hi}>Hi gamer! 👋 How can we help you today?</Text>

            <Pressable style={({ pressed }) => [s.callBtn, pressed && { opacity: 0.85 }]} onPress={() => { setOpen(false); callCafe() }}>
              <Ionicons name="call" size={18} color="#fff" />
              <Text style={s.callT}>Call {CAFE_PHONE_SHOW}</Text>
            </Pressable>

            <Text style={s.lab}>CHAT ON WHATSAPP</Text>
            {QUICK.map((q) => (
              <Pressable key={q.label} style={({ pressed }) => [s.opt, pressed && { backgroundColor: '#e9fbf0' }]} onPress={() => send(q.msg)}>
                <Ionicons name={q.icon} size={18} color="#128C7E" />
                <Text style={s.optT}>{q.label}</Text>
                <Ionicons name="logo-whatsapp" size={16} color={WA_GREEN} />
              </Pressable>
            ))}

            <Pressable style={({ pressed }) => [s.opt, { borderStyle: 'dashed' }, pressed && { backgroundColor: '#f1f7ff' }]} onPress={raise}>
              <Ionicons name="ticket-outline" size={18} color={C.p} />
              <Text style={s.optT}>Raise a support ticket</Text>
              <Ionicons name="chevron-forward" size={16} color={C.muted} />
            </Pressable>
          </View>
        </Animated.View>
      ) : null}

      <View style={[s.fabWrap, { bottom, right: 14 }]} pointerEvents="box-none">
        {!open ? <Animated.View style={[s.ring, ring]} pointerEvents="none" /> : null}
        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityLabel="Chat or call Heritage Gaming Cafe"
          style={({ pressed }) => [s.fab, pressed && { transform: [{ scale: 0.94 }] }]}
        >
          <Ionicons name={open ? 'close' : 'logo-whatsapp'} size={30} color="#fff" />
        </Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50 },
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(6,26,74,0.35)' },
  fabWrap: { position: 'absolute', width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 58, height: 58, borderRadius: 29, backgroundColor: WA_GREEN },
  fab: { width: 58, height: 58, borderRadius: 29, backgroundColor: WA_GREEN, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  panel: { position: 'absolute', width: 300, maxWidth: '92%', backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#075E54', padding: 14 },
  headIc: { width: 38, height: 38, borderRadius: 19, backgroundColor: WA_GREEN, alignItems: 'center', justifyContent: 'center' },
  headT: { color: '#fff', fontWeight: '900', fontSize: 15 },
  headS: { color: '#bfe9dd', fontSize: 11.5, marginTop: 1 },
  body: { padding: 14, backgroundColor: '#f4efe6' },
  hi: { backgroundColor: '#fff', borderRadius: 12, borderTopLeftRadius: 2, padding: 10, color: C.ink, fontWeight: '600', fontSize: 13.5, lineHeight: 19, marginBottom: 12, alignSelf: 'flex-start' },
  callBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.p, borderRadius: 12, minHeight: 44 },
  callT: { color: '#fff', fontWeight: '800', fontSize: 14.5 },
  lab: { fontSize: 10.5, fontWeight: '800', color: C.muted, letterSpacing: 1.2, marginTop: 14, marginBottom: 6 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#d9e7df', paddingVertical: 10, paddingHorizontal: 12, marginBottom: 7 },
  optT: { flex: 1, color: C.ink, fontWeight: '700', fontSize: 13.5 },
})

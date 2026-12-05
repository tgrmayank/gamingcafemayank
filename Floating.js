// Floating WhatsApp button (shows on every screen). One tap opens WhatsApp chat with the cafe, message depends on the screen
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Linking, Platform, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from './store'

export const CAFE_PHONE = '918941801033' // WhatsApp format (country code + number)
export const CAFE_PHONE_SHOW = '+91 89418 01033'
export const WA_GREEN = '#25D366'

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

// ready message by current screen
const BY_SCREEN = {
  Home: 'Hi Heritage Gaming Cafe! I would like to know about your gaming slots and rates.',
  Games: 'Hi Heritage Gaming Cafe! Which games and consoles are available today?',
  GameDetail: 'Hi Heritage Gaming Cafe! I want to know more about a game and its availability.',
  Book: 'Hi Heritage Gaming Cafe! I want to book a gaming slot. Please confirm the availability.',
  Bookings: 'Hi Heritage Gaming Cafe! I need help with my booking.',
  Ticket: 'Hi Heritage Gaming Cafe! I need help with my booking pass.',
  Offers: 'Hi Heritage Gaming Cafe! Please share the current offers and coupons.',
  OfferDetail: 'Hi Heritage Gaming Cafe! I want to use an offer. Please guide me.',
  RaiseTicket: 'Hi Heritage Gaming Cafe! I need support regarding my issue.',
  MyTickets: 'Hi Heritage Gaming Cafe! I want an update on my support ticket.',
}
const DEFAULT_MSG = 'Hi Heritage Gaming Cafe! I need some help.'

function deepName(st) {
  if (!st) return ''
  const r = st.routes && st.routes[st.index || 0]
  if (!r) return ''
  return r.state ? deepName(r.state) || r.name : r.name
}

export function FloatingHelp({ navRef, hidden }) {
  const app = useApp()
  const insets = useSafeAreaInsets()
  const pulse = useRef(new Animated.Value(0)).current
  const native = Platform.OS !== 'web'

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

  const tap = () => {
    let name = ''
    try { name = (navRef && navRef.current && navRef.current.getCurrentRoute && navRef.current.getCurrentRoute().name) || '' } catch (e) {}
    const who = app.name ? '\n\n(Name: ' + app.name + (app.phone ? ', Mobile: +91 ' + app.phone : '') + ')' : ''
    openWhatsApp((BY_SCREEN[name] || DEFAULT_MSG) + who)
  }

  if (hidden) return null

  const ring = { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] }

  return (
    <View style={s.root} pointerEvents="box-none">
      <View style={[s.fabWrap, { bottom: insets.bottom + 96, right: 14 }]} pointerEvents="box-none">
        <Animated.View style={[s.ring, ring]} pointerEvents="none" />
        <Pressable onPress={tap} accessibilityLabel="Chat with Heritage Gaming Cafe on WhatsApp" style={({ pressed }) => [s.fab, pressed && { transform: [{ scale: 0.94 }] }]}>
          <Ionicons name="logo-whatsapp" size={32} color="#fff" />
        </Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50 },
  fabWrap: { position: 'absolute', width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 58, height: 58, borderRadius: 29, backgroundColor: WA_GREEN },
  fab: { width: 58, height: 58, borderRadius: 29, backgroundColor: WA_GREEN, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
})

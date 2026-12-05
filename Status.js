// Full-screen status pages shown over the whole app:
//  1. MaintenanceScreen - website under maintenance (switched on/off from the database: app_settings 'maintenance')
//  2. BannedScreen      - phone number permanently blocked by the admin (table banned_phones)
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { Ionicons } from '@expo/vector-icons'
import { C, IMG, shadow } from './theme'
import { Btn } from './ui'
import { useApp } from './store'
import { SUPPORT_EMAIL } from './data'
import { CAFE_PHONE_SHOW, WA_GREEN, callCafe, openWhatsApp } from './Floating'

const native = Platform.OS !== 'web'

// gear outline path
function gearPath(cx, cy, ro, ri, n) {
  const step = (Math.PI * 2) / n
  const pt = (r, a) => (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2)
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = i * step
    d += (i ? 'L' : 'M') + pt(ri, a) + 'L' + pt(ro, a + step * 0.16) + 'L' + pt(ro, a + step * 0.44) + 'L' + pt(ri, a + step * 0.6)
  }
  return d + 'Z'
}

function Gear({ size, color, hole, dir = 1, speed = 9000, style }) {
  const spin = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: speed, easing: Easing.linear, useNativeDriver: native }))
    loop.start()
    return () => loop.stop()
  }, [])
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: dir > 0 ? ['0deg', '360deg'] : ['360deg', '0deg'] })
  const h = size / 2
  return (
    <Animated.View style={[{ width: size, height: size, transform: [{ rotate: rot }] }, style]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Path d={gearPath(h, h, h * 0.98, h * 0.78, 10)} fill={color} />
        <Circle cx={h} cy={h} r={h * 0.5} fill={hole} />
        <Circle cx={h} cy={h} r={h * 0.22} fill={color} />
      </Svg>
    </Animated.View>
  )
}

function Bar() {
  const a = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(a, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.quad), useNativeDriver: false }))
    loop.start()
    return () => loop.stop()
  }, [])
  return (
    <View style={m.track}>
      <Animated.View style={[m.fill, { left: a.interpolate({ inputRange: [0, 1], outputRange: ['-40%', '100%'] }) }]} />
    </View>
  )
}

function Footer({ children }) {
  return <Text style={m.foot}>{children}</Text>
}

function Page({ children }) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={m.scroll} showsVerticalScrollIndicator={false}>
        <View style={m.col}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  )
}

function Brand() {
  return (
    <View style={m.brand}>
      <Image source={IMG.logo} style={m.logo} resizeMode="contain" />
      <View>
        <Text style={m.brandT}>HERITAGE GAMING CAFE</Text>
        <Text style={m.brandS}>Play together</Text>
      </View>
    </View>
  )
}

// ======================= 1. MAINTENANCE =======================
export function MaintenanceScreen({ info, onRetry, busy }) {
  const eta = info && info.eta ? Date.parse(info.eta) : 0
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 20000); return () => clearInterval(id) }, [])
  const left = eta ? eta - now : 0
  const hh = Math.floor(left / 3600000)
  const mm = Math.max(1, Math.ceil((left % 3600000) / 60000))
  const when = eta ? new Date(eta).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''
  const title = (info && info.title) || 'We will be back soon'
  const msg = (info && info.message) || 'Our booking website is under maintenance. We are making it faster and better for you.'

  return (
    <Page>
      <Brand />
      <View style={[m.hero, shadow]}>
        <View style={[m.blob, { width: 220, height: 220, right: -70, top: -70, backgroundColor: C.cyan, opacity: 0.18 }]} />
        <View style={[m.blob, { width: 160, height: 160, left: -60, bottom: -50, backgroundColor: C.p, opacity: 0.5 }]} />
        <View style={m.pill}><View style={m.pillDot} /><Text style={m.pillT}>SCHEDULED MAINTENANCE</Text></View>
        <View style={m.art}>
          <Image source={IMG.ps5} style={m.ps5} resizeMode="contain" />
          <Gear size={74} color="#ffb020" hole={C.navy} style={{ position: 'absolute', right: -6, top: 2 }} />
          <Gear size={42} color="#29b6f6" hole={C.navy} dir={-1} speed={6000} style={{ position: 'absolute', left: -2, bottom: 14 }} />
        </View>
        <Text style={m.h1}>{title}</Text>
        <Text style={m.sub}>{msg}</Text>
        <Bar />
      </View>

      <View style={[m.card, shadow]}>
        <View style={m.etaRow}>
          <View style={m.etaIc}><Ionicons name="time-outline" size={22} color={C.p} /></View>
          <View style={{ flex: 1 }}>
            <Text style={m.etaL}>{eta ? (left > 0 ? 'Expected back in' : 'Almost done') : 'Back online'}</Text>
            <Text style={m.etaV}>{eta ? (left > 0 ? (hh ? hh + ' hr ' : '') + mm + ' min' : 'Any moment now') : 'Very soon'}</Text>
            {eta ? <Text style={m.etaS}>Around {when}</Text> : null}
          </View>
        </View>
      </View>

      <View style={[m.card, shadow]}>
        <Text style={m.cardH}>While we work on it</Text>
        {[
          ['calendar-outline', 'Your existing bookings and passes are safe.'],
          ['shield-checkmark-outline', 'Your account and data are secure.'],
          ['chatbubbles-outline', 'Need a slot urgently? Call or WhatsApp us and we will help.'],
        ].map(([ic, t]) => (
          <View key={t} style={m.li}>
            <View style={m.liIc}><Ionicons name={ic} size={18} color={C.p} /></View>
            <Text style={m.liT}>{t}</Text>
          </View>
        ))}
      </View>

      <Btn label={busy ? 'Checking...' : 'Check again'} icon="refresh-outline" onPress={onRetry} disabled={busy} style={{ marginTop: 4 }} />
      <Btn label="Chat on WhatsApp" icon="logo-whatsapp" onPress={() => openWhatsApp('Hi Heritage Gaming Cafe! The website is under maintenance. I want to book a gaming slot.')} style={{ backgroundColor: WA_GREEN, marginTop: 10 }} textStyle={{ color: '#fff' }} />
      <Btn label={'Call ' + CAFE_PHONE_SHOW} icon="call-outline" kind="ghost" onPress={callCafe} style={{ marginTop: 10 }} />
      <Footer>Thank you for your patience.{'\n'}Heritage Gaming Cafe</Footer>
    </Page>
  )
}

// ======================= 2. PHONE BANNED =======================
const mask = (p) => (p && p.length >= 4 ? '+91 XXXXXX' + p.slice(-4) : '+91 XXXXXXXXXX')

export function BannedScreen({ info, phone, onLogout }) {
  const ref = (info && info.ref) || '-'
  const num = (info && info.phone) || phone || ''
  const when = info && info.at ? new Date(info.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const reason = (info && info.reason) || 'Fake or fraudulent bookings'
  const appeal = 'Hi Heritage Gaming Cafe, my mobile number ending ' + String(num).slice(-4) + ' has been blocked (Reference ' + ref + '). I would like to request a review of this decision.'
  const mail = 'mailto:' + SUPPORT_EMAIL + '?subject=' + encodeURIComponent('[' + ref + '] Account block review request') + '&body=' + encodeURIComponent('Reference: ' + ref + '\nMobile: ' + mask(num) + '\n\nPlease explain why you think this block was a mistake:\n')

  return (
    <Page>
      <Brand />
      <View style={[m.hero, { backgroundColor: '#1a0f2e' }, shadow]}>
        <View style={[m.blob, { width: 230, height: 230, right: -80, top: -80, backgroundColor: '#ff4d4f', opacity: 0.2 }]} />
        <View style={[m.blob, { width: 170, height: 170, left: -70, bottom: -60, backgroundColor: '#5b2bd6', opacity: 0.45 }]} />
        <View style={[m.pill, { backgroundColor: 'rgba(255,77,79,0.18)' }]}><Ionicons name="lock-closed" size={11} color="#ff8587" /><Text style={[m.pillT, { color: '#ff8587' }]}>PERMANENT BLOCK</Text></View>
        <View style={m.art}>
          <Image source={IMG.ps5} style={[m.ps5, { opacity: 0.45 }]} resizeMode="contain" />
          <View style={m.banWrap}>
            <Svg width={150} height={150} viewBox="0 0 150 150">
              <Circle cx={75} cy={75} r={62} stroke="#ff4d4f" strokeWidth={13} fill="rgba(26,15,46,0.35)" />
              <Line x1={31} y1={119} x2={119} y2={31} stroke="#ff4d4f" strokeWidth={13} strokeLinecap="round" />
            </Svg>
          </View>
        </View>
        <Text style={m.h1}>Account permanently blocked</Text>
        <Text style={m.sub}>This mobile number can no longer be used to create an account or book at Heritage Gaming Cafe.</Text>
        <View style={m.refChip}><Text style={m.refL}>REFERENCE</Text><Text style={m.refV}>{ref}</Text></View>
      </View>

      <View style={[m.card, shadow]}>
        <Text style={m.cardH}>Why this happened</Text>
        <View style={m.reason}>
          <Ionicons name="alert-circle" size={22} color={C.bad} />
          <View style={{ flex: 1 }}>
            <Text style={m.reasonT}>{reason}</Text>
            <Text style={m.reasonS}>Fake bookings block slots that genuine players could have used and cause loss to the cafe. After review, this decision is permanent.</Text>
          </View>
        </View>
        {[['Blocked number', mask(num)], ['Reference', ref], ['Date', when || '-'], ['Status', 'Permanent']].map(([a, b], i, arr) => (
          <View key={a} style={[m.kv, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
            <Text style={m.kvA}>{a}</Text>
            <Text style={[m.kvB, a === 'Status' && { color: C.bad }]}>{b}</Text>
          </View>
        ))}
      </View>

      <View style={[m.card, shadow]}>
        <Text style={m.cardH}>What this means</Text>
        {[
          'You cannot log in or create an account with this number.',
          'You cannot book any game, table or slot online.',
          'Upcoming bookings made with this number have been cancelled.',
        ].map((t) => (
          <View key={t} style={m.li}>
            <View style={[m.liIc, { backgroundColor: '#fdecea' }]}><Ionicons name="close" size={18} color={C.bad} /></View>
            <Text style={m.liT}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={[m.card, shadow]}>
        <Text style={m.cardH}>Think this is a mistake?</Text>
        <Text style={m.liT}>You can ask for a review. Please keep your reference number ready. Our team will check the records and reply to you.</Text>
        <Btn label="Request review on WhatsApp" icon="logo-whatsapp" onPress={() => openWhatsApp(appeal)} style={{ backgroundColor: WA_GREEN, marginTop: 14 }} textStyle={{ color: '#fff' }} />
        <Btn label="Email our team" icon="mail-outline" kind="ghost" onPress={() => Linking.openURL(mail).catch(() => {})} style={{ marginTop: 10 }} />
      </View>

      <Btn label="Log out" icon="log-out-outline" kind="soft" onPress={onLogout} style={{ marginTop: 2 }} />
      <Footer>Reference {ref}{'\n'}Heritage Gaming Cafe</Footer>
    </Page>
  )
}

// ======================= gate used by App.js =======================
export function StatusGate() {
  const app = useApp()
  const maint = app.maintenance && app.maintenance.on
  if (!maint && !app.banned) return null
  return (
    <View style={m.overlay}>
      {maint ? (
        <MaintenanceScreen info={app.maintenance} onRetry={app.refresh} busy={app.checking} />
      ) : (
        <BannedScreen info={app.banned} phone={app.phone} onLogout={app.logout} />
      )}
    </View>
  )
}

const m = StyleSheet.create({
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 40, backgroundColor: C.bg },
  scroll: { padding: 16, paddingBottom: 40, alignItems: 'center' },
  col: { width: '100%', maxWidth: 520 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14, marginTop: 4 },
  logo: { width: 46, height: 46, borderRadius: 12, backgroundColor: '#fff' },
  brandT: { fontWeight: '900', color: C.ink, letterSpacing: 1.1, fontSize: 14 },
  brandS: { color: C.muted, fontSize: 11.5, fontWeight: '700', marginTop: 1 },
  hero: { backgroundColor: C.navy, borderRadius: 26, padding: 20, alignItems: 'center', overflow: 'hidden', marginBottom: 14 },
  blob: { position: 'absolute', borderRadius: 999 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,176,32,0.16)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12 },
  pillDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#ffb020' },
  pillT: { color: '#ffc95c', fontSize: 10.5, fontWeight: '900', letterSpacing: 1.3 },
  art: { width: 210, height: 190, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  ps5: { width: 170, height: 172 },
  banWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  h1: { color: '#fff', fontSize: 25, fontWeight: '900', textAlign: 'center', marginTop: 6, lineHeight: 31 },
  sub: { color: '#b9cdf3', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  track: { width: '100%', height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 20, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, width: '40%', borderRadius: 3, backgroundColor: '#29b6f6' },
  refChip: { marginTop: 16, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center' },
  refL: { color: '#a7b4d6', fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  refV: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: 2, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 12 },
  cardH: { fontSize: 16, fontWeight: '900', color: C.ink, marginBottom: 10 },
  etaRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  etaIc: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  etaL: { color: C.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  etaV: { color: C.ink, fontSize: 22, fontWeight: '900', marginTop: 1 },
  etaS: { color: C.muted, fontSize: 12.5, marginTop: 1 },
  li: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  liIc: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  liT: { flex: 1, color: '#2a3b63', fontSize: 13.5, lineHeight: 20 },
  reason: { flexDirection: 'row', gap: 10, backgroundColor: '#fdecea', borderRadius: 14, padding: 12, marginBottom: 6 },
  reasonT: { color: C.bad, fontWeight: '900', fontSize: 14.5 },
  reasonS: { color: '#7a2a24', fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.line },
  kvA: { color: C.muted, fontWeight: '700', fontSize: 13.5 },
  kvB: { color: C.ink, fontWeight: '900', fontSize: 13.5 },
  foot: { textAlign: 'center', color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 18 },
})

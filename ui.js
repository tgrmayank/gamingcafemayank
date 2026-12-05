import React from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { C, GIMG, shadow } from './theme'

// Page wrapper with safe area (scrolls by default)
export function Screen({ children, scroll = true, edges = ['top'], pad = 16, bottom = 40, style }) {
  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: C.bg }, style]}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ padding: pad, paddingBottom: bottom }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  )
}

// Top bar for stack screens
export function Header({ title, sub, onBack, right }) {
  return (
    <View style={u.hd}>
      {onBack ? (
        <Pressable onPress={onBack} style={u.hdBack} accessibilityLabel="Back" hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        {sub ? <Text style={u.hdSub}>{sub}</Text> : null}
        <Text style={u.hdTitle} numberOfLines={1}>{title}</Text>
      </View>
      {right || null}
    </View>
  )
}

export function Btn({ label, onPress, kind = 'solid', disabled, icon, style, textStyle }) {
  const solid = kind === 'solid'
  const danger = kind === 'danger'
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        u.btn,
        solid && { backgroundColor: C.p },
        kind === 'soft' && { backgroundColor: '#e7f2ff' },
        kind === 'ghost' && { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
        danger && { backgroundColor: '#fdecea' },
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={solid ? '#fff' : danger ? C.bad : C.p} style={{ marginRight: 8 }} /> : null}
      <Text style={[u.btnT, { color: solid ? '#fff' : danger ? C.bad : C.p }, textStyle]}>{label}</Text>
    </Pressable>
  )
}

export function Chip({ on, onPress, children, disabled, style }) {
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={[u.chip, on && u.chipOn, disabled && { opacity: 0.4 }, style]}>
      <Text style={[u.chipT, on && { color: '#fff' }, disabled && { textDecorationLine: 'line-through' }]}>{children}</Text>
    </Pressable>
  )
}

export function Card({ children, style }) {
  return <View style={[u.card, shadow, style]}>{children}</View>
}

// game picture (photo for tables/board games, coloured badge for console games)
export function GameTile({ g, size = 52 }) {
  if (!g) return <View style={{ width: size, height: size }} />
  if (g.imgUrl) {
    return <Image source={{ uri: g.imgUrl }} style={{ width: size, height: size, borderRadius: 14, backgroundColor: '#fff' }} resizeMode="contain" />
  }
  if (g.img && GIMG[g.img]) {
    return <Image source={GIMG[g.img]} style={{ width: size, height: size, borderRadius: 14, backgroundColor: '#fff' }} resizeMode="contain" />
  }
  const cols = String(g.col || '#0a4fd6,#29b6f6').split(',')
  return (
    <View style={{ width: size, height: size, borderRadius: 14, backgroundColor: cols[0], borderBottomWidth: 4, borderBottomColor: cols[1] || cols[0], alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: size > 60 ? 22 : 14 }}>{g.ab || g.n.charAt(0)}</Text>
    </View>
  )
}

export function Empty({ icon = 'calendar-outline', title, sub }) {
  return (
    <View style={u.empty}>
      <Ionicons name={icon} size={38} color={C.muted} />
      <Text style={u.emptyT}>{title}</Text>
      {sub ? <Text style={u.emptyS}>{sub}</Text> : null}
    </View>
  )
}

export function Row({ icon, label, value, onPress, danger, last, right }) {
  const body = (
    <View style={[u.row, last && { borderBottomWidth: 0 }]}>
      <View style={[u.rowIc, danger && { backgroundColor: '#fdecea' }]}>
        <Ionicons name={icon} size={18} color={danger ? C.bad : C.p} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[u.rowT, danger && { color: C.bad }]}>{label}</Text>
        {value ? <Text style={u.rowS}>{value}</Text> : null}
      </View>
      {right || (onPress ? <Ionicons name="chevron-forward" size={18} color={C.muted} /> : null)}
    </View>
  )
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body
}

// 18+ notice strip (used on games, booking and login)
export function AgeNote({ go, style }) {
  return (
    <View style={[u.age, style]}>
      <View style={u.ageBadge}><Text style={u.ageBadgeT}>18+</Text></View>
      <Text style={u.ageT}>
        Adults only. You must be 18 or older to create an account or book a session.
        {go ? <Text style={{ color: C.p, fontWeight: '800' }} onPress={() => go('children')}>{' '}Learn more</Text> : null}
      </Text>
    </View>
  )
}

export const u = StyleSheet.create({
  age: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff4dc', borderRadius: 14, borderWidth: 1, borderColor: '#f3d9a4', padding: 10, marginBottom: 12 },
  ageBadge: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  ageBadgeT: { color: '#fff', fontWeight: '900', fontSize: 13 },
  ageT: { flex: 1, color: '#7a4a0a', fontSize: 12.5, lineHeight: 18, fontWeight: '600' },
  hd: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  hdBack: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...shadow },
  hdSub: { fontSize: 12, color: C.muted, fontWeight: '700' },
  hdTitle: { fontSize: 20, fontWeight: '900', color: C.ink },
  btn: { minHeight: 48, borderRadius: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnT: { fontWeight: '800', fontSize: 15 },
  chip: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.p, borderColor: C.p },
  chipT: { fontWeight: '700', color: C.ink, fontSize: 14 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 12 },
  empty: { alignItems: 'center', paddingVertical: 36, gap: 6 },
  emptyT: { fontWeight: '800', color: C.ink, fontSize: 16, marginTop: 6 },
  emptyS: { color: C.muted, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  rowIc: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  rowT: { fontWeight: '800', color: C.ink, fontSize: 15 },
  rowS: { color: C.muted, fontSize: 12, marginTop: 1 },
})

// "By continuing, you agree to our Terms & Privacy Policy" line
export function LegalNote({ verb = 'continuing', go }) {
  return (
    <Text style={{ fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 10, lineHeight: 18 }}>
      By {verb}, you agree to our{' '}
      <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => go('terms')}>Terms & Conditions</Text> and{' '}
      <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => go('privacy')}>Privacy Policy</Text>.
    </Text>
  )
}

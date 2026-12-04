// Booking pass: barcode, status stamp, printer animation, download (PDF/print) and share
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Animated, Easing, Image, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'
import * as Print from 'expo-print'
import * as Clipboard from 'expo-clipboard'
import { Ionicons } from '@expo/vector-icons'
import { C, GIMG, IMG } from './theme'
import { code128, dlabel, gbyname, isPast, rs, tokenFor, trange } from './data'

export function Barcode({ value, height = 52, color = '#0f2250' }) {
  const { bars, width } = code128(value)
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} 50`} preserveAspectRatio="none">
      {bars.map((b, i) => (
        <Rect key={i} x={b.x} y={0} width={b.w} height={50} fill={color} />
      ))}
    </Svg>
  )
}

export function ticketStatus(r) {
  const cx = r.st === 'cancelled'
  const past = isPast(r)
  const pend = !cx && !past && r.method === 'UPI' && r.paymentStatus === 'Pending'
  if (cx) return { label: 'CANCELLED', color: '#d93025', sub: 'SLOT RELEASED' }
  if (past) return { label: 'COMPLETED', color: '#0a4fd6', sub: 'THANK YOU FOR PLAYING' }
  if (pend) return { label: 'PENDING', color: '#b45309', sub: 'PAYMENT UNDER VERIFICATION' }
  return { label: 'CONFIRMED', color: '#16a34a', sub: 'SLOT RESERVED' }
}

function Stamp({ st }) {
  return (
    <View style={[t.stamp, { borderColor: st.color }]} pointerEvents="none">
      <Text style={[t.stampTop, { color: st.color }]}>HERITAGE GAMING CAFE</Text>
      <Text style={[t.stampMain, { color: st.color }]}>{st.label}</Text>
      <Text style={[t.stampSub, { color: st.color }]}>{st.sub}</Text>
    </View>
  )
}

function Fact({ icon, label, value }) {
  return (
    <View style={t.fact}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Ionicons name={icon} size={12} color={C.muted} />
        <Text style={t.factL}>{label}</Text>
      </View>
      <Text style={t.factV} numberOfLines={2}>{value}</Text>
    </View>
  )
}

export function TicketCard({ r }) {
  const g = gbyname(r.gn)
  const tok = r.token || tokenFor(r.date, r.id)
  const st = ticketStatus(r)
  const booked = new Date(r.createdAt || r.ts || Date.now()).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  return (
    <View style={t.tk}>
      <View style={t.band}>
        <Image source={IMG.logo} style={t.logo} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={t.brand}>HERITAGE GAMING CAFE</Text>
          <Text style={t.brandSub}>PLAYER ACCESS PASS</Text>
        </View>
        <View style={t.admit}>
          <Text style={t.admitL}>ADMIT</Text>
          <Text style={t.admitN}>{r.pl}</Text>
        </View>
      </View>
      <View style={t.strip}>
        <Ionicons name="game-controller-outline" size={14} color="#fff" />
        <Text style={t.stripT}>PLAYER 1 READY · PRESS START</Text>
      </View>
      <View style={t.body}>
        <Text style={t.lab}>GAME SESSION</Text>
        <View style={t.gameRow}>
          {g && g.img && GIMG[g.img] ? (
            <Image source={GIMG[g.img]} style={t.gi} resizeMode="contain" />
          ) : (
            <View style={[t.gi, { backgroundColor: String((g && g.col) || '#0a4fd6').split(',')[0], alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ color: '#fff', fontWeight: '900' }}>{(g && g.ab) || r.gn.charAt(0)}</Text>
            </View>
          )}
          <Text style={t.gameN}>{r.gn}</Text>
        </View>
        <View style={t.tok}>
          <Text style={t.tokL}>TOKEN NO.</Text>
          <Text style={t.tokV}>{tok}</Text>
        </View>
        <View style={t.grid}>
          <Fact icon="calendar-outline" label="Date" value={dlabel(r.date)} />
          <Fact icon="time-outline" label="Time slot" value={trange(r.h, r.hrs)} />
          <Fact icon="headset-outline" label="Player" value={r.name} />
          <Fact icon="call-outline" label="Mobile" value={'+91 ' + r.phone} />
          <Fact icon="people-outline" label="Session" value={r.hrs + ' hr · ' + r.pl + ' player' + (r.pl > 1 ? 's' : '')} />
          <Fact icon="cash-outline" label="Amount" value={rs(r.total)} />
        </View>
        <Text style={t.fine}>
          Valid only for the date & slot shown · Non-transferable · Show this pass at the counter ·{' '}
          {r.method === 'UPI' ? 'UPI payment is subject to cafe verification' : 'Pay at cafe unless marked paid'}
        </Text>
        <Stamp st={st} />
      </View>
      <View style={t.cut}>
        <View style={[t.notch, { left: -9 }]} />
        <View style={t.dash} />
        <View style={[t.notch, { right: -9 }]} />
      </View>
      <View style={t.stub}>
        <Text style={t.scan}>SCAN TOKEN AT COUNTER</Text>
        <View style={{ width: '100%', paddingHorizontal: 6 }}><Barcode value={tok} /></View>
        <Text style={t.bcn}>{tok}</Text>
        <View style={t.meta}>
          <View><Text style={t.metaL}>Method</Text><Text style={t.metaV}>{r.method || 'Cash on counter'}</Text></View>
          <View style={{ alignItems: 'center' }}><Text style={t.metaL}>Payment</Text><Text style={t.metaV}>{r.paymentStatus || 'Pending'}</Text></View>
          <View style={{ alignItems: 'flex-end' }}><Text style={t.metaL}>Booked</Text><Text style={t.metaV}>{booked}</Text></View>
        </View>
        <Text style={t.serial}>NO. {r.id}</Text>
      </View>
    </View>
  )
}

// The pass slides out of a small printer
export function PrinterTicket({ r, duration = 4200 }) {
  const [H, setH] = useState(0)
  const [state, setState] = useState('printing')
  const y = useRef(new Animated.Value(0)).current
  const anim = useRef(null)
  const [dots, setDots] = useState(0)

  useEffect(() => {
    if (!H) return
    y.setValue(-H)
    anim.current = Animated.timing(y, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' })
    anim.current.start(({ finished }) => { if (finished) setState('done') })
    return () => anim.current && anim.current.stop()
  }, [H])

  useEffect(() => {
    if (state !== 'printing') return
    const id = setInterval(() => setDots((d) => (d + 1) % 4), 380)
    return () => clearInterval(id)
  }, [state])

  const skip = () => {
    if (state === 'printing') { if (anim.current) anim.current.stop(); y.setValue(0); setState('done') }
  }

  return (
    <Pressable onPress={skip}>
      <View style={t.prt}>
        <View style={t.prtTop}>
          <Ionicons name="game-controller" size={18} color="#fff" />
          <View style={{ flex: 1 }}>
            <Text style={t.prtBrand}>HERITAGE</Text>
            <Text style={t.prtSub}>TICKET PRINTER · HG-58</Text>
          </View>
          <View style={t.lcd}><Text style={t.lcdT}>{state === 'printing' ? 'PRINTING' + '.'.repeat(dots) : 'TAKE YOUR PASS'}</Text></View>
        </View>
        <View style={t.mouth}><View style={t.slot} /></View>
      </View>
      <View style={{ overflow: 'hidden', height: H || undefined, marginHorizontal: 10, marginTop: -2 }}>
        <Animated.View style={{ transform: [{ translateY: y }], opacity: H ? 1 : 0 }} onLayout={(e) => { if (!H) setH(Math.round(e.nativeEvent.layout.height)) }}>
          <TicketCard r={r} />
        </Animated.View>
      </View>
    </Pressable>
  )
}

// ---------- actions ----------
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

export function ticketText(r) {
  return [
    'Heritage Gaming Cafe Booking',
    'Booking ID: ' + r.id,
    'Token: ' + (r.token || tokenFor(r.date, r.id)),
    'Game: ' + r.gn,
    'Date: ' + dlabel(r.date),
    'Time: ' + trange(r.h, r.hrs),
    'Name: ' + r.name,
    'Mobile: +91 ' + r.phone,
    'Players: ' + r.pl,
    'Total: ' + rs(r.total),
    'Payment: ' + (r.paymentStatus || 'Pay at cafe'),
  ].join('\n')
}

export async function shareTicket(r) {
  const msg = ticketText(r)
  try {
    await Share.share({ title: 'Heritage Gaming Cafe Booking Pass', message: msg })
  } catch (e) {
    try {
      await Clipboard.setStringAsync(msg)
      Alert.alert('Copied', 'Booking details copied to clipboard.')
    } catch (e2) {
      Alert.alert('Not available', 'Sharing is not available on this device.')
    }
  }
}

function ticketHtml(r) {
  const st = ticketStatus(r)
  const tok = r.token || tokenFor(r.date, r.id)
  const { bars, width } = code128(tok)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 50" width="100%" height="60" preserveAspectRatio="none">${bars.map((b) => `<rect x="${b.x}" y="0" width="${b.w}" height="50" fill="#0f2250"/>`).join('')}</svg>`
  const row = (a, b) => `<tr><td style="color:#5b6b8c;padding:6px 0">${a}</td><td style="text-align:right;font-weight:700;padding:6px 0">${esc(b)}</td></tr>`
  return `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#eef6ff;padding:24px">
<div style="max-width:420px;margin:auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #dbe8fb">
<div style="background:#0a4fd6;color:#fff;padding:16px"><div style="font-weight:900;letter-spacing:1px">HERITAGE GAMING CAFE</div><div style="font-size:11px;opacity:.85">PLAYER ACCESS PASS · ADMIT ${esc(r.pl)}</div></div>
<div style="padding:16px">
<div style="font-size:20px;font-weight:900;color:#0b1f4d">${esc(r.gn)}</div>
<div style="margin:10px 0;padding:10px;background:#e7f2ff;border-radius:12px"><span style="font-size:11px;color:#5b6b8c">TOKEN NO.</span><br><b style="font-size:18px;letter-spacing:1px">${esc(tok)}</b></div>
<table style="width:100%;border-collapse:collapse;font-size:14px">
${row('Date', dlabel(r.date))}${row('Time slot', trange(r.h, r.hrs))}${row('Player', r.name)}${row('Mobile', '+91 ' + r.phone)}
${row('Session', r.hrs + ' hr, ' + r.pl + ' player' + (r.pl > 1 ? 's' : ''))}${row('Amount', rs(r.total))}${row('Payment', (r.method || 'Cash on counter') + ' · ' + (r.paymentStatus || 'Pending'))}
</table>
<div style="margin:14px 0;text-align:center"><span style="display:inline-block;border:3px solid ${st.color};color:${st.color};padding:6px 16px;border-radius:8px;font-weight:900;transform:rotate(-6deg)">${st.label}</span></div>
${svg}<div style="text-align:center;font-size:12px;letter-spacing:2px;margin-top:4px">${esc(tok)}</div>
<p style="font-size:11px;color:#5b6b8c">Valid only for the date and slot shown. Non-transferable. Show this pass at the counter. Booking ID ${esc(r.id)}.</p>
</div></div></body></html>`
}

export async function downloadTicket(r) {
  try {
    await Print.printAsync({ html: ticketHtml(r) })
  } catch (e) {
    Alert.alert('Could not open', 'Could not create the ticket PDF on this device. Use Share instead.')
  }
}

export function TicketDock({ r }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
      <Pressable style={[t.dk, { backgroundColor: C.p, flex: 1.4 }]} onPress={() => downloadTicket(r)}>
        <Ionicons name="download-outline" size={18} color="#fff" />
        <Text style={t.dkT}>Download Ticket</Text>
      </Pressable>
      <Pressable style={[t.dk, { backgroundColor: '#e7f2ff', flex: 1 }]} onPress={() => shareTicket(r)}>
        <Ionicons name="share-social-outline" size={18} color={C.p} />
        <Text style={[t.dkT, { color: C.p }]}>Share</Text>
      </Pressable>
    </View>
  )
}

const t = StyleSheet.create({
  tk: { backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  band: { backgroundColor: C.p, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  logo: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#fff' },
  brand: { color: '#fff', fontWeight: '900', letterSpacing: 0.8, fontSize: 13 },
  brandSub: { color: '#cfe3ff', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  admit: { backgroundColor: '#fff', borderRadius: 10, paddingVertical: 4, paddingHorizontal: 10, alignItems: 'center' },
  admitL: { fontSize: 9, fontWeight: '800', color: C.muted },
  admitN: { fontSize: 18, fontWeight: '900', color: C.p },
  strip: { backgroundColor: C.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 6 },
  stripT: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  body: { padding: 14, position: 'relative' },
  lab: { fontSize: 11, fontWeight: '800', color: C.muted, letterSpacing: 1.2 },
  gameRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  gi: { width: 46, height: 46, borderRadius: 12 },
  gameN: { flex: 1, fontSize: 20, fontWeight: '900', color: C.ink },
  tok: { backgroundColor: '#e7f2ff', borderRadius: 12, padding: 10, marginTop: 12 },
  tokL: { fontSize: 10, fontWeight: '800', color: C.muted, letterSpacing: 1.2 },
  tokV: { fontSize: 18, fontWeight: '900', color: C.p, letterSpacing: 1.2, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  fact: { width: '50%', paddingVertical: 6, paddingRight: 8 },
  factL: { fontSize: 11, color: C.muted, fontWeight: '700' },
  factV: { fontSize: 14, color: C.ink, fontWeight: '800', marginTop: 2 },
  fine: { fontSize: 10.5, color: C.muted, marginTop: 8, lineHeight: 15 },
  stamp: { position: 'absolute', right: 10, top: 6, transform: [{ rotate: '-9deg' }], borderWidth: 3, borderRadius: 10, paddingVertical: 3, paddingHorizontal: 10, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)' },
  stampTop: { fontSize: 6.5, fontWeight: '800', letterSpacing: 1.2 },
  stampMain: { fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  stampSub: { fontSize: 6.5, fontWeight: '800', letterSpacing: 1 },
  cut: { height: 18, justifyContent: 'center' },
  dash: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.line, marginHorizontal: 14 },
  notch: { position: 'absolute', top: 0, width: 18, height: 18, borderRadius: 9, backgroundColor: C.bg },
  stub: { padding: 14, alignItems: 'center' },
  scan: { fontSize: 10, fontWeight: '800', color: C.muted, letterSpacing: 1.4, marginBottom: 6 },
  bcn: { fontSize: 12, fontWeight: '800', color: C.ink, letterSpacing: 2, marginTop: 4 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10 },
  metaL: { fontSize: 10, color: C.muted, fontWeight: '700' },
  metaV: { fontSize: 11, color: C.ink, fontWeight: '800', marginTop: 1 },
  serial: { fontSize: 10, color: C.muted, fontWeight: '700', marginTop: 8, letterSpacing: 1.2 },
  prt: { backgroundColor: '#1d2433', borderRadius: 18, padding: 12 },
  prtTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prtBrand: { color: '#fff', fontWeight: '900', letterSpacing: 1.5, fontSize: 13 },
  prtSub: { color: '#8d98b3', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  lcd: { backgroundColor: '#0e2a1c', borderRadius: 6, paddingVertical: 4, paddingHorizontal: 8 },
  lcdT: { color: '#5dffa4', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  mouth: { height: 14, backgroundColor: '#0f1420', borderRadius: 7, marginTop: 10, justifyContent: 'center', paddingHorizontal: 8 },
  slot: { height: 4, borderRadius: 2, backgroundColor: '#000' },
  dk: { height: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dkT: { color: '#fff', fontWeight: '800', fontSize: 14 },
})

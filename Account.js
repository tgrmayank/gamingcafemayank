// Bookings, ticket view, support tickets, profile, login, legal pages
import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Animated, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { C, shadow } from './theme'
import { AgeNote, Btn, Card, Empty, GameTile, Header, LegalNote, Row, Screen } from './ui'
import { useApp } from './store'
import { PrinterTicket, TicketDock, ticketStatus } from './Ticket'
import { LEGAL } from './legalData'
import { setConsent } from './Cookie'
import GoogleIcon from './GoogleIcon'
import { signInWithGoogle } from './googleAuth'
import { CAFE_PHONE_SHOW, WA_GREEN, callCafe, openWhatsApp } from './Floating'
import { ISSUES, SUPPORT_EMAIL, bkKind, dlabel, fmtPhone, gbyname, isPast, rs, sortKey, trange, validName, validPhone } from './data'

const Title = ({ children }) => <Text style={st.title}>{children}</Text>

// ---------------- Bookings tab ----------------
export function Bookings({ navigation }) {
  const app = useApp()
  const [armed, setArmed] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  // Bookings page needs login: tapping the Bookings tab while logged out opens the login screen
  const inRef = useRef(app.loggedIn)
  inRef.current = app.loggedIn
  useEffect(() => {
    const unsub = navigation.addListener('tabPress', () => { if (!inRef.current) navigation.navigate('Login') })
    return unsub
  }, [navigation])

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => { if (app.cloud) app.refresh() })
    return unsub
  }, [navigation, app.cloud])

  const up = app.bookings.filter((b) => b.st === 'confirmed' && !isPast(b)).sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : 1))
  const past = app.bookings.filter((b) => !(b.st === 'confirmed' && !isPast(b)))

  const cancel = (b) => {
    if (armed !== b.id) {
      setArmed(b.id)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setArmed(null), 5000)
      return
    }
    setArmed(null)
    app.cancelBooking(b.id)
  }

  const card = (b, upcoming) => {
    const g = gbyname(b.gn)
    const tk = app.tickets.filter((t) => t.bk === b.id)
    const stt = b.st === 'cancelled' ? ['Cancelled', C.bad, '#fdecea'] : upcoming ? ['Confirmed', C.ok, '#e8f7ee'] : ['Completed', C.p, '#e7f2ff']
    const pendingUpi = upcoming && b.method === 'UPI' && b.paymentStatus === 'Pending'
    return (
      <View key={b.id} style={[st.bkc, shadow]}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <GameTile g={g} size={54} />
          <View style={{ flex: 1 }}>
            <Text style={st.bN}>{b.gn}</Text>
            <Text style={st.bS}>{dlabel(b.date)} • {trange(b.h, b.hrs)}</Text>
            <Text style={st.bS}>{b.hrs} hr • {b.pl} player{b.pl === 1 ? '' : 's'} • {rs(b.total)}</Text>
            <Text style={st.bS}>ID {b.id}</Text>
          </View>
          <View style={[st.chip, { backgroundColor: stt[2] }]}><Text style={[st.chipT, { color: stt[1] }]}>{stt[0]}</Text></View>
        </View>
        {pendingUpi ? (
          <View style={st.pend}><Ionicons name="time-outline" size={14} color={C.gold} /><Text style={st.pendT}>UPI payment pending verification</Text></View>
        ) : null}
        <Btn label="View / Download ID Card" kind="soft" onPress={() => navigation.navigate('Ticket', { id: b.id })} style={{ marginTop: 12, minHeight: 42 }} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <Btn label={tk.length ? 'Help (' + tk.length + ')' : 'Get help'} kind="ghost" icon="help-circle-outline" onPress={() => navigation.navigate('RaiseTicket', { id: b.id })} style={{ flex: 1, minHeight: 42 }} />
          {upcoming ? (
            <Btn label={armed === b.id ? 'Tap again to confirm' : 'Cancel booking'} kind="danger" onPress={() => cancel(b)} style={{ flex: 1, minHeight: 42 }} />
          ) : null}
        </View>
        {armed === b.id && b.method === 'UPI' ? <Text style={st.warn}>UPI payments are not refunded if you cancel.</Text> : null}
      </View>
    )
  }

  if (!app.loggedIn) {
    return (
      <Screen>
        <Title>Bookings</Title>
        <View style={[st.gate, shadow]}>
          <View style={st.gateIc}><Ionicons name="lock-closed" size={30} color={C.p} /></View>
          <Text style={st.gateH}>Login required</Text>
          <Text style={st.gateP}>Please log in to see your bookings, tickets and ID cards.</Text>
          <Pressable style={({ pressed }) => [st.gBtn, pressed && { opacity: 0.85 }]} onPress={() => navigation.navigate('Login')}>
            <GoogleIcon size={20} />
            <Text style={st.gBtnT}>Continue with Google</Text>
          </Pressable>
        </View>
      </Screen>
    )
  }

  return (
    <Screen>
      <Title>Bookings</Title>
      <Btn label="+ Book a New Slot" onPress={() => navigation.navigate('Book')} style={{ marginBottom: 14 }} />
      {!app.bookings.length ? <Empty title="No bookings yet." sub="Pick a game and reserve your slot." /> : null}
      {up.length ? <><Text style={st.sec}>Upcoming</Text>{up.map((b) => card(b, true))}</> : null}
      {past.length ? <><Text style={st.sec}>Past & Cancelled</Text>{past.map((b) => card(b, false))}</> : null}
    </Screen>
  )
}

// ---------------- Ticket (ID card) ----------------
export function TicketScreen({ navigation, route }) {
  const app = useApp()
  const r = app.bookings.find((b) => b.id === (route.params && route.params.id))
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ marginHorizontal: -4, marginTop: -8 }}><Header title="Booking ID Card" onBack={() => navigation.goBack()} /></View>
      {r ? (
        <>
          <PrinterTicket r={r} />
          <TicketDock r={r} />
          <Text style={st.note}>Scan the barcode at the counter - it holds your token number.</Text>
        </>
      ) : (
        <Empty icon="alert-circle-outline" title="Booking not found" />
      )}
    </Screen>
  )
}

// General ticket categories (used when a ticket is raised from Profile, not from a booking)
const GEN = {
  'Booking issue': [
    ['b1', 'Slot / timing question', 'Availability, change or late arrival'],
    ['b2', 'Booking not showing', 'I booked but cannot see it'],
    ['b3', 'Group, party or tournament', 'Enquiry for a bigger booking'],
    ['oth', 'Something else', 'Any other booking question'],
  ],
  'Payment / Refund': [
    ['p1', 'Money deducted', 'Paid but booking not confirmed'],
    ['p2', 'Refund status', 'Where is my refund?'],
    ['p3', 'Paid twice / wrong amount', 'I was charged incorrectly'],
    ['oth', 'Something else', 'Any other payment question'],
  ],
  'Offer or coupon': [
    ['o1', 'Coupon not working', 'Code is rejected or not applied'],
    ['o2', 'Offer details', 'I want to know how an offer works'],
    ['oth', 'Something else', 'Any other offer question'],
  ],
  'Game / Equipment': [
    ['g1', 'Game request', 'Ask for a new game or table'],
    ['g2', 'Equipment problem', 'Controller, screen, console or table issue'],
    ['g3', 'Staff or service feedback', 'Tell us about your experience'],
    ['oth', 'Something else', 'Any other question'],
  ],
  'Account / Login': [
    ['a1', 'Cannot log in', 'Google or mobile number problem'],
    ['a2', 'Change name or mobile', 'My details are wrong'],
    ['a3', 'Delete my data', 'Privacy or account deletion request'],
    ['oth', 'Something else', 'Any other account question'],
  ],
  Other: [
    ['oth', 'Something else', 'Anything not listed above'],
  ],
}
const FOLLOW = [
  ['f1', 'Any update on this ticket?', 'Please share the status'],
  ['f2', 'Still not resolved', 'The issue is still there'],
  ['f3', 'Please close this ticket', 'My issue is solved'],
  ['oth', 'Something else', 'Add more details to this ticket'],
]
const CATS = Object.keys(GEN)

// ---------------- Raise a support ticket ----------------
// Works 3 ways: from a booking (params.id), as a follow-up on an old ticket (params.tk), or from Profile with any category / Other
export function RaiseTicket({ navigation, route }) {
  const app = useApp()
  const p = route.params || {}
  const b = p.id ? app.bookings.find((x) => x.id === p.id) : null
  const ft = p.tk ? app.tickets.find((x) => x.id === p.tk) : null
  const [cat, setCat] = useState(null)
  const [pick, setPick] = useState(null)
  const [relB, setRelB] = useState(b ? b.id : null)
  const [relT, setRelT] = useState(ft ? ft.id : null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)
  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))

  if (p.id && !b) return <Screen><Header title="Get help" onBack={back} /><Empty title="Booking not found" /></Screen>
  if (p.tk && !ft) return <Screen><Header title="Get help" onBack={back} /><Empty title="Ticket not found" /></Screen>

  if (!b && !app.loggedIn) {
    return (
      <Screen>
        <Header title="Raise a ticket" sub="Get help" onBack={back} />
        <View style={[st.gate, shadow]}>
          <View style={st.gateIc}><Ionicons name="lock-closed" size={30} color={C.p} /></View>
          <Text style={st.gateH}>Login required</Text>
          <Text style={st.gateP}>Please log in so we can reach you about your ticket.</Text>
          <Btn label="Log in" onPress={() => navigation.navigate('Login')} style={{ alignSelf: 'stretch' }} />
        </View>
      </Screen>
    )
  }

  const rb = relB ? app.bookings.find((x) => x.id === relB) : null
  const g = gbyname((b || rb || {}).gn)
  const list = ft ? FOLLOW : b ? ISSUES[bkKind(b)] : cat ? GEN[cat] : []
  const catName = ft ? ft.cat : b ? null : cat
  const myBk = app.bookings.slice(0, 5)
  const myTk = app.tickets.filter((x) => !ft || x.id !== ft.id).slice(0, 5)

  const submit = () => {
    if (!b && !ft && !cat) { setErr('Please choose a category'); return }
    if (pick === null) { setErr('Please choose what the issue is'); return }
    const o = list[pick]
    const m = msg.trim()
    if (o[0] === 'oth' && m.length < 10) { setErr('Please describe your issue (at least 10 characters)'); return }
    const where = rb ? ' - ' + rb.gn : relT ? ' - Ticket #' + relT : ''
    const t = {
      id: 'TKT' + Date.now().toString(36).toUpperCase().slice(-6), cat: ft ? ft.cat : b ? o[3] : cat,
      bk: rb ? rb.id : null, tk: relT || null, subj: o[1] + where,
      msg: m || 'Issue: ' + o[1] + '. ' + o[2], name: (b && b.name) || app.name, phone: (b && b.phone) || app.phone, status: 'open', created: Date.now(),
    }
    app.addTicket(t)
    setDone(t)
  }

  if (done) {
    const body = 'Ticket ID: ' + done.id + '\nCategory: ' + done.cat + (done.bk ? '\nBooking ID: ' + done.bk : '') + (done.tk ? '\nRelated ticket: ' + done.tk : '') + '\nName: ' + done.name + '\nMobile: +91 ' + done.phone + '\n\n' + done.msg
    const mail = 'mailto:' + SUPPORT_EMAIL + '?subject=' + encodeURIComponent('[' + done.id + '] ' + done.subj) + '&body=' + encodeURIComponent(body)
    return (
      <Screen>
        <Header title="Ticket raised" sub={done.bk ? '#' + done.bk : 'Support'} onBack={back} />
        <View style={{ alignItems: 'center', paddingVertical: 20 }}>
          <View style={st.okIc}><Ionicons name="checkmark" size={30} color="#fff" /></View>
          <Text style={st.okT}>We got your request</Text>
          <Text style={st.okP}>Our team will look into it and get back to you on +91 {done.phone}. You can track it in My tickets.</Text>
          <View style={st.tkId}><Text style={st.tkIdT}>{done.id}</Text></View>
        </View>
        <Btn label="Message us on WhatsApp" icon="logo-whatsapp" onPress={() => openWhatsApp('Hi Heritage Gaming Cafe, I raised a support ticket.\n\n' + body)} style={{ backgroundColor: WA_GREEN }} textStyle={{ color: '#fff' }} />
        <Btn label="Email this ticket" icon="mail-outline" kind="ghost" onPress={() => Linking.openURL(mail).catch(() => {})} style={{ marginTop: 10 }} />
        <Btn label="View my tickets" icon="ticket-outline" onPress={() => navigation.replace('MyTickets')} style={{ marginTop: 10 }} />
      </Screen>
    )
  }

  return (
    <Screen>
      <Header title={ft ? 'Ticket follow-up' : 'Raise a ticket'} sub={ft ? '#' + ft.id : 'Get help'} onBack={back} />
      {b ? (
        <View style={[st.mini, shadow]}>
          <GameTile g={g} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={st.bN}>{b.gn}</Text>
            <Text style={st.bS}>{dlabel(b.date)} • {trange(b.h, b.hrs)}</Text>
          </View>
        </View>
      ) : null}
      {ft ? (
        <View style={[st.mini, shadow]}>
          <View style={st.loginIc}><Ionicons name="ticket-outline" size={22} color={C.p} /></View>
          <View style={{ flex: 1 }}>
            <Text style={st.bN} numberOfLines={1}>{ft.subj}</Text>
            <Text style={st.bS}>{ft.cat} • {ft.status === 'closed' ? 'Closed' : 'Open'}</Text>
          </View>
        </View>
      ) : null}

      {!b && !ft ? (
        <>
          <Text style={st.q}>Choose a category</Text>
          <Text style={st.qs}>Pick the one that fits, or choose Other.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATS.map((c) => (
              <Pressable key={c} style={[st.cat, cat === c && { backgroundColor: C.p, borderColor: C.p }]} onPress={() => { setCat(c); setPick(null); setErr('') }}>
                <Text style={[st.catT, cat === c && { color: '#fff' }]}>{c}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {list.length ? (
        <>
          <Text style={st.q}>What is the issue?</Text>
          <Text style={st.qs}>Choose the one that fits best.</Text>
          {list.map((o, i) => {
            const on = pick === i
            return (
              <Pressable key={o[0]} style={[st.opt, on && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => { setPick(i); setErr('') }}>
                <View style={{ flex: 1 }}>
                  <Text style={st.bN}>{o[1]}</Text>
                  <Text style={st.bS}>{o[2]}</Text>
                </View>
                <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.p : C.line} />
              </Pressable>
            )
          })}
        </>
      ) : null}

      {!b && !ft && (myBk.length || myTk.length) ? (
        <>
          <Text style={st.q}>Related to (optional)</Text>
          <Text style={st.qs}>Link one of your bookings or tickets.</Text>
          <Pressable style={[st.opt, !relB && !relT && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => { setRelB(null); setRelT(null) }}>
            <Text style={[st.bN, { flex: 1 }]}>Not related to anything</Text>
            <Ionicons name={!relB && !relT ? 'radio-button-on' : 'radio-button-off'} size={22} color={!relB && !relT ? C.p : C.line} />
          </Pressable>
          {myBk.map((x) => {
            const on = relB === x.id
            return (
              <Pressable key={x.id} style={[st.opt, on && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => { setRelB(x.id); setRelT(null) }}>
                <GameTile g={gbyname(x.gn)} size={34} />
                <View style={{ flex: 1 }}>
                  <Text style={st.bN}>Booking • {x.gn}</Text>
                  <Text style={st.bS}>{dlabel(x.date)} • {trange(x.h, x.hrs)} • {x.id}</Text>
                </View>
                <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.p : C.line} />
              </Pressable>
            )
          })}
          {myTk.map((x) => {
            const on = relT === x.id
            return (
              <Pressable key={x.id} style={[st.opt, on && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => { setRelT(x.id); setRelB(null) }}>
                <View style={[st.loginIc, { width: 34, height: 34, borderRadius: 10 }]}><Ionicons name="ticket-outline" size={18} color={C.p} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={st.bN}>Ticket • #{x.id}</Text>
                  <Text style={st.bS} numberOfLines={1}>{x.subj}</Text>
                </View>
                <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.p : C.line} />
              </Pressable>
            )
          })}
        </>
      ) : null}

      <Text style={st.q}>Tell us more</Text>
      <Text style={st.qs}>Optional, but it helps us fix it faster.</Text>
      <TextInput style={st.ta} multiline maxLength={600} value={msg} onChangeText={setMsg} placeholder="Describe what happened" placeholderTextColor="#98a6c4" textAlignVertical="top" />
      <Text style={st.cc}>{msg.length} / 600</Text>
      {err ? <Text style={st.err}>{err}</Text> : null}
      <Btn label="Submit ticket" icon="send-outline" onPress={submit} style={{ marginTop: 10 }} />
    </Screen>
  )
}

export function MyTickets({ navigation }) {
  const app = useApp()
  return (
    <Screen>
      <Header title="My tickets" sub="Support requests" onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))} />
      <Btn label="+ Raise a new ticket" onPress={() => navigation.navigate('RaiseTicket')} style={{ marginBottom: 14 }} />
      {!app.tickets.length ? <Empty icon="ticket-outline" title="No tickets yet" sub="Raise a ticket for any category, or from a booking using “Get help”." /> : null}
      {app.tickets.map((t) => (
        <Card key={t.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={st.bN}>#{t.id}</Text>
            <View style={[st.chip, { backgroundColor: t.status === 'closed' ? '#e7f2ff' : t.status === 'in_progress' ? '#e8f7ee' : '#fff4dc' }]}><Text style={[st.chipT, { color: t.status === 'closed' ? C.p : t.status === 'in_progress' ? C.ok : C.gold }]}>{t.status === 'closed' ? 'Closed' : t.status === 'in_progress' ? 'In progress' : 'Open'}</Text></View>
          </View>
          <Text style={[st.bN, { marginTop: 6 }]}>{t.subj}</Text>
          <Text style={st.bS}>{t.cat} • {new Date(t.created).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
          {t.bk ? <Text style={st.bS}>Booking {t.bk}</Text> : null}
          {t.tk ? <Text style={st.bS}>Related to ticket #{t.tk}</Text> : null}
          <Text style={[st.bS, { marginTop: 6, color: C.ink }]}>{t.msg}</Text>
          {t.reply ? (
            <View style={st.reply}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="chatbubble-ellipses" size={14} color={C.ok} />
                <Text style={st.replyH}>Reply from Heritage Gaming Cafe</Text>
              </View>
              <Text style={st.replyT}>{t.reply}</Text>
            </View>
          ) : null}
          <Btn label="Follow up on this ticket" kind="soft" icon="chatbubble-ellipses-outline" onPress={() => navigation.navigate('RaiseTicket', { tk: t.id })} style={{ marginTop: 10, minHeight: 42 }} />
        </Card>
      ))}
    </Screen>
  )
}

// ---------------- Profile tab ----------------
export function Profile({ navigation }) {
  const app = useApp()
  const [lg, setLg] = useState(false)
  const [del, setDel] = useState(false)
  const lgT = useRef(null)
  useEffect(() => () => clearTimeout(lgT.current), [])

  const conf = app.bookings.filter((b) => b.st === 'confirmed')
  const upcoming = conf.filter((b) => !isPast(b)).sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : 1))
  const hours = conf.filter((b) => isPast(b)).reduce((n, b) => n + b.hrs, 0)
  const next = upcoming[0]
  const has = !!app.name

  const logout = () => {
    if (!lg) { setLg(true); clearTimeout(lgT.current); lgT.current = setTimeout(() => setLg(false), 3000); return }
    clearTimeout(lgT.current); setLg(false); app.logout()
  }

  return (
    <Screen>
      <Title>Profile</Title>
      <View style={[st.ph, shadow]}>
        <View style={st.av}><Text style={st.avT}>{(app.name || 'G').charAt(0).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.pn}>{app.name || 'Guest Gamer'}</Text>
          <Text style={st.bS}>{app.phone ? fmtPhone(app.phone) : has ? 'Add your mobile number' : 'Create your profile to book faster'}</Text>
          {has ? <View style={st.badge}><Ionicons name="ribbon-outline" size={12} color={C.p} /><Text style={st.badgeT}>Heritage Member</Text></View> : null}
        </View>
        <Pressable onPress={() => navigation.navigate(app.loggedIn || has ? 'EditProfile' : 'Login')}><Text style={st.link}>{has ? 'Edit' : 'Log in'}</Text></Pressable>
      </View>

      <View style={st.stats}>
        {[[conf.length, 'Bookings'], [upcoming.length, 'Upcoming'], [hours, 'Hours Played']].map(([n, l]) => (
          <View key={l} style={[st.stat, shadow]}><Text style={st.statN}>{n}</Text><Text style={st.statL}>{l}</Text></View>
        ))}
      </View>

      {next ? (
        <Pressable style={[st.next, shadow]} onPress={() => navigation.navigate('Bookings')}>
          <GameTile g={gbyname(next.gn)} size={48} />
          <View style={{ flex: 1 }}>
            <Text style={st.nl}>NEXT SESSION</Text>
            <Text style={st.bN}>{next.gn}</Text>
            <Text style={st.bS}>{dlabel(next.date)} • {trange(next.h, next.hrs)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={C.muted} />
        </Pressable>
      ) : null}

      <Text style={st.sec}>My activity</Text>
      <Card>
        <Row icon="calendar-outline" label="My Bookings" value={upcoming.length ? upcoming.length + ' upcoming' : 'View all bookings'} onPress={() => navigation.navigate('Bookings')} />
        <Row icon="gift-outline" label="Offers & Coupons" value="Deals for members" onPress={() => navigation.navigate('Offers')} />
        <Row icon="add-circle-outline" label="Raise a Ticket" value="Any category, Other, or about your tickets" onPress={() => navigation.navigate(app.loggedIn ? 'RaiseTicket' : 'Login')} />
        <Row icon="ticket-outline" label="My Tickets" value={app.tickets.length ? app.tickets.length + ' raised - track or follow up' : 'Raise and track your requests'} onPress={() => navigation.navigate('MyTickets')} last />
      </Card>

      <Text style={st.sec}>Account & settings</Text>
      <Card>
        <Row icon="person-outline" label={has ? 'Edit Profile' : 'Create Profile'} value="Name & mobile number" onPress={() => navigation.navigate(has ? 'EditProfile' : 'Login')} last />
      </Card>

      <Text style={st.sec}>Help & support</Text>
      <Card>
        <Row icon="help-circle-outline" label="Help & Support" value="Raise a ticket for any issue" onPress={() => navigation.navigate(app.loggedIn ? 'RaiseTicket' : 'Login')} />
        <Row icon="logo-whatsapp" label="Chat on WhatsApp" value={CAFE_PHONE_SHOW} onPress={() => openWhatsApp('Hi Heritage Gaming Cafe! I need help.')} />
        <Row icon="call-outline" label="Call us" value={CAFE_PHONE_SHOW} onPress={callCafe} />
        <Row icon="mail-outline" label="Email us" value={SUPPORT_EMAIL} onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL).catch(() => {})} last />
      </Card>

      <Text style={st.sec}>Legal & privacy</Text>
      <Card>
        <Row icon="document-text-outline" label="Terms & Conditions" value="Rules for bookings and payments" onPress={() => navigation.navigate('Legal', { k: 'terms' })} />
        <Row icon="shield-half-outline" label="Children’s Data & Age Policy" value="18+ only, how we protect minors’ data" onPress={() => navigation.navigate('Legal', { k: 'children' })} />
        <Row icon="refresh-circle-outline" label="Refund Policy" value="Cancellations and UPI payments" onPress={() => navigation.navigate('Legal', { k: 'refund' })} />
        <Row icon="shield-checkmark-outline" label="Privacy Policy" value="How your data is used and your rights" onPress={() => navigation.navigate('Legal', { k: 'privacy' })} />
        <Row icon="finger-print-outline" label="Cookie Policy" value="What we store on your device" onPress={() => navigation.navigate('CookiePolicy')} />
        <Row icon="options-outline" label="Cookie settings" value="Change your cookie choice" onPress={() => setConsent(null)} />
        <Row icon="information-circle-outline" label="About Heritage" value="Version 1.0" last />
      </Card>

      <Text style={st.sec}>Account actions</Text>
      <Card>
        {has ? <Row icon="log-out-outline" label={lg ? 'Tap again to log out' : 'Log out'} value="Sign out from this device" onPress={logout} /> : null}
        <Row icon="trash-outline" label="Delete account" value="Erase your details, bookings and tickets" danger onPress={() => setDel(true)} last />
      </Card>
      <Text style={st.foot}>Heritage Gaming Cafe • v1.0</Text>

      <Modal visible={del} transparent animationType="fade" onRequestClose={() => setDel(false)}>
        <View style={st.mo}>
          <View style={st.mc}>
            <View style={[st.loginIc, { backgroundColor: '#fdecea', alignSelf: 'center' }]}><Ionicons name="trash-outline" size={22} color={C.bad} /></View>
            <Text style={[st.pn, { textAlign: 'center', marginTop: 10 }]}>Delete your account?</Text>
            <Text style={[st.bS, { textAlign: 'center', marginVertical: 8 }]}>This will delete your name, mobile number, bookings, notifications, tickets and consent record from this device, and log you out. This cannot be undone.</Text>
            <Btn label="Delete everything" kind="danger" onPress={async () => { await app.eraseAll(); setDel(false); navigation.navigate('Home') }} />
            <Btn label="Cancel" kind="ghost" onPress={() => setDel(false)} style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>
    </Screen>
  )
}

// ---------------- Login: Google -> mobile number -> success ----------------
export function Login({ navigation }) {
  const app = useApp()
  const [step, setStep] = useState(app.google ? 2 : 1) // 1 Google, 2 mobile number, 3 success
  const [g, setG] = useState(app.google || null)
  const [busy, setBusy] = useState(false)
  const [gErr, setGErr] = useState('')
  const [name, setName] = useState(app.name || (app.google && app.google.name) || '')
  const [phone, setPhone] = useState(app.phone || '')
  const [ok, setOk] = useState(false)
  const [adult, setAdult] = useState(false)
  const [e, setE] = useState({})
  const phoneRef = useRef(null)
  const doneT = useRef(null)
  const pop = useRef(new Animated.Value(0)).current
  useEffect(() => () => clearTimeout(doneT.current), [])

  const google = async () => {
    if (busy) return
    setBusy(true); setGErr('')
    try {
      const u = await signInWithGoogle()
      setG(u)
      if (u.name && !name) setName(u.name)
      setStep(2)
    } catch (err) {
      setGErr('Google sign-in failed. Please try again.')
    }
    setBusy(false)
  }

  const submit = () => {
    const er = {}
    if (!validName(name)) er.n = 'Please enter your full name'
    if (!validPhone(phone)) er.p = 'Enter a valid 10-digit mobile number'
    if (!adult) er.a = 'You must confirm that you are 18 or older to continue'
    if (!ok) er.c = 'Please tick the box to give your consent'
    setE(er)
    if (Object.keys(er).length) return
    app.login(name, phone, g, true)
    setStep(3)
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start()
    doneT.current = setTimeout(() => navigation.goBack(), 1500)
  }

  const close = (
    <Pressable onPress={() => navigation.goBack()} style={{ alignSelf: 'flex-end' }} hitSlop={10}>
      <Ionicons name="close" size={26} color={C.ink} />
    </Pressable>
  )

  if (step === 3) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.View style={[st.okIc, { width: 84, height: 84, borderRadius: 42, transform: [{ scale: pop }] }]}>
          <Ionicons name="checkmark" size={46} color="#fff" />
        </Animated.View>
        <Text style={st.okT}>Login successful</Text>
        <Text style={st.okP}>Welcome, {(name || '').trim().split(' ')[0]}! You are all set to book your slots.</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {close}
        <View style={{ alignItems: 'center', marginVertical: 10 }}>
          <View style={st.loginBig}><Ionicons name="game-controller" size={34} color="#fff" /></View>
          <Text style={st.lt}>{step === 1 ? 'Log in to Heritage' : 'One last step'}</Text>
          <Text style={[st.bS, { textAlign: 'center' }]}>
            {step === 1 ? 'Log in with your Google account to book slots and view your tickets.' : 'Add your mobile number to finish. We use it for your bookings and tickets.'}
          </Text>
        </View>

        {step === 1 ? (
          <>
            <AgeNote go={(k) => navigation.navigate('Legal', { k })} style={{ marginTop: 14 }} />
            <Pressable style={({ pressed }) => [st.gBtn, { marginTop: 6 }, pressed && { opacity: 0.85 }]} onPress={google} disabled={busy}>
              {busy ? <ActivityIndicator size="small" color={C.p} /> : <GoogleIcon size={22} />}
              <Text style={st.gBtnT}>{busy ? 'Connecting to Google...' : 'Continue with Google'}</Text>
            </Pressable>
            {gErr ? <Text style={[st.err2, { textAlign: 'center', marginTop: 10 }]}>{gErr}</Text> : null}
            <Text style={[st.bS, { textAlign: 'center', marginTop: 16 }]}>
              By continuing you accept our{' '}
              <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'terms' })}>Terms</Text> and{' '}
              <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'privacy' })}>Privacy Policy</Text>.
            </Text>
          </>
        ) : (
          <>
            <View style={st.gChip}>
              <Ionicons name="checkmark-circle" size={24} color={C.ok} />
              <View style={{ flex: 1 }}>
                <Text style={st.bN}>Google account connected</Text>
                <Text style={st.bS} numberOfLines={1}>{(g && g.email) || 'Add your details to finish'}</Text>
              </View>
              <Pressable onPress={() => { setG(null); setStep(1) }} hitSlop={8}><Text style={st.link}>Change</Text></Pressable>
            </View>

            <Text style={st.fl}>Full name</Text>
            <View style={[st.inp, e.n && { borderColor: C.bad }]}>
              <Ionicons name="person-outline" size={18} color={C.muted} />
              <TextInput style={st.ti} value={name} onChangeText={(v) => { setName(v); setE({ ...e, n: null }) }} placeholder="Your name" placeholderTextColor="#98a6c4" returnKeyType="next" onSubmitEditing={() => phoneRef.current && phoneRef.current.focus()} autoComplete="name" />
            </View>
            {e.n ? <Text style={st.err2}>{e.n}</Text> : null}
            <Text style={st.fl}>Mobile number</Text>
            <View style={[st.inp, e.p && { borderColor: C.bad }]}>
              <Text style={st.pre}>+91</Text>
              <TextInput ref={phoneRef} style={st.ti} value={phone} onChangeText={(v) => { setPhone(v.replace(/\D/g, '').slice(0, 10)); setE({ ...e, p: null }) }} placeholder="10-digit mobile number" placeholderTextColor="#98a6c4" keyboardType="number-pad" maxLength={10} onSubmitEditing={submit} />
            </View>
            {e.p ? <Text style={st.err2}>{e.p}</Text> : null}
            <Pressable style={st.cons} onPress={() => { setAdult(!adult); setE({ ...e, a: null }) }}>
              <Ionicons name={adult ? 'checkbox' : 'square-outline'} size={24} color={adult ? C.p : C.muted} />
              <Text style={st.consT}>
                I confirm that I am <Text style={{ fontWeight: '900' }}>18 years of age or older</Text>. I understand that persons under 18 cannot create an account or make a booking. See the{' '}
                <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'children' })}>Children’s Data & Age Policy</Text>.
              </Text>
            </Pressable>
            {e.a ? <Text style={st.err2}>{e.a}</Text> : null}
            <Pressable style={st.cons} onPress={() => { setOk(!ok); setE({ ...e, c: null }) }}>
              <Ionicons name={ok ? 'checkbox' : 'square-outline'} size={24} color={ok ? C.p : C.muted} />
              <Text style={st.consT}>
                I agree to the{' '}
                <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'terms' })}>Terms & Conditions</Text> and consent to Heritage Gaming Cafe using my name and mobile number for bookings, as described in the{' '}
                <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'privacy' })}>Privacy Policy</Text>.
              </Text>
            </Pressable>
            {e.c ? <Text style={st.err2}>{e.c}</Text> : null}
            <Btn label="Login" onPress={submit} style={{ marginTop: 18 }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

export function EditProfile({ navigation }) {
  const app = useApp()
  const [name, setName] = useState(app.name)
  const [phone, setPhone] = useState(app.phone)
  const [e, setE] = useState({})
  const save = () => {
    const er = {}
    if (!validName(name)) er.n = 'Please enter your full name'
    if (!validPhone(phone)) er.p = 'Enter a valid 10-digit mobile number'
    setE(er)
    if (Object.keys(er).length) return
    app.updateProfile(name, phone)
    navigation.goBack()
  }
  return (
    <Screen>
      <Header title={app.name ? 'Edit Profile' : 'Create Profile'} onBack={() => navigation.goBack()} />
      <View style={{ alignItems: 'center', marginVertical: 14 }}>
        <View style={st.avBig}><Text style={[st.avT, { fontSize: 30 }]}>{(name || 'G').charAt(0).toUpperCase()}</Text></View>
        <Text style={[st.bS, { marginTop: 8, textAlign: 'center' }]}>Your name and mobile number are used for booking confirmations.</Text>
      </View>
      <Text style={st.fl}>Full name</Text>
      <View style={[st.inp, e.n && { borderColor: C.bad }]}>
        <Ionicons name="person-outline" size={18} color={C.muted} />
        <TextInput style={st.ti} value={name} onChangeText={(v) => { setName(v); setE({ ...e, n: null }) }} placeholder="Your name" placeholderTextColor="#98a6c4" />
      </View>
      {e.n ? <Text style={st.err2}>{e.n}</Text> : null}
      <Text style={st.fl}>Mobile number</Text>
      <View style={[st.inp, e.p && { borderColor: C.bad }]}>
        <Text style={st.pre}>+91</Text>
        <TextInput style={st.ti} value={phone} onChangeText={(v) => { setPhone(v.replace(/\D/g, '').slice(0, 10)); setE({ ...e, p: null }) }} placeholder="10-digit mobile number" placeholderTextColor="#98a6c4" keyboardType="number-pad" maxLength={10} />
      </View>
      {e.p ? <Text style={st.err2}>{e.p}</Text> : null}
      <Btn label="Save Changes" onPress={save} style={{ marginTop: 20 }} />
      <Btn label="Cancel" kind="ghost" onPress={() => navigation.goBack()} style={{ marginTop: 10 }} />
    </Screen>
  )
}

// ---------------- Legal ----------------
export function Legal({ navigation, route }) {
  const [k, setK] = useState((route.params && route.params.k) || 'terms')
  useEffect(() => { if (route.params && route.params.k) setK(route.params.k) }, [route.params && route.params.k])
  const D = LEGAL[k] || LEGAL.terms
  const tabs = [['terms', 'Terms'], ['privacy', 'Privacy'], ['children', 'Children'], ['refund', 'Refund']]
  return (
    <Screen>
      <Header title={D.title} sub="Legal" onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))} />
      <View style={st.ltabs}>
        {tabs.map(([key, label]) => (
          <Pressable key={key} style={[st.ltab, k === key && { backgroundColor: C.p }]} onPress={() => setK(key)}>
            <Text style={[st.ltabT, k === key && { color: '#fff' }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {D.intro ? <Text style={st.lintro}>{D.intro}</Text> : null}
      {D.summary ? (
        <View style={st.lsum}>
          <Text style={st.lsumH}>In short</Text>
          <Text style={st.lsumT}>{D.summary}</Text>
        </View>
      ) : null}
      {D.sections.map(([h, blocks], i) => (
        <View key={i} style={{ marginTop: 16 }}>
          <Text style={st.lh}>{i + 1}. {h}</Text>
          {blocks.map((b, j) =>
            b[0] === 'p' ? (
              <Text key={j} style={st.lp}>{b[1]}</Text>
            ) : (
              <View key={j}>
                {b[1].map((li, q) => (
                  <View key={q} style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <Text style={st.lp}>•</Text>
                    <Text style={[st.lp, { flex: 1, marginTop: 0 }]}>{li}</Text>
                  </View>
                ))}
              </View>
            )
          )}
        </View>
      ))}
      <Text style={[st.bS, { marginTop: 20, textAlign: 'center' }]}>Questions? Email {SUPPORT_EMAIL}</Text>
    </Screen>
  )
}

const st = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '900', color: C.ink, marginBottom: 14 },
  sec: { fontSize: 17, fontWeight: '900', color: C.ink, marginTop: 10, marginBottom: 10 },
  bkc: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 12 },
  bN: { fontWeight: '800', color: C.ink, fontSize: 15 },
  bS: { color: C.muted, fontSize: 12.5, marginTop: 2, lineHeight: 18 },
  chip: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  chipT: { fontWeight: '800', fontSize: 11.5 },
  pend: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: C.goldBg, borderRadius: 10, padding: 8, marginTop: 10 },
  pendT: { color: C.gold, fontWeight: '700', fontSize: 12 },
  warn: { color: C.bad, fontSize: 12, marginTop: 6, textAlign: 'center' },
  login: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 14 },
  loginIc: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  loginBig: { width: 72, height: 72, borderRadius: 24, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  note: { color: C.muted, textAlign: 'center', marginTop: 12, fontSize: 12.5 },
  mini: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 6 },
  q: { fontSize: 16, fontWeight: '900', color: C.ink, marginTop: 16 },
  qs: { color: C.muted, fontSize: 12.5, marginBottom: 8 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderColor: 'transparent', padding: 12, marginBottom: 8 },
  ta: { minHeight: 110, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, color: C.ink, fontSize: 15 },
  cc: { textAlign: 'right', color: C.muted, fontSize: 11.5, marginTop: 4 },
  err: { color: C.bad, fontWeight: '700', marginTop: 6 },
  reply: { backgroundColor: '#e8f7ee', borderRadius: 12, padding: 10, marginTop: 10 },
  replyH: { color: C.ok, fontWeight: '900', fontSize: 12 },
  replyT: { color: C.ink, fontSize: 13, lineHeight: 19, marginTop: 4 },
  cat: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  catT: { fontWeight: '700', color: C.ink, fontSize: 13.5 },
  okIc: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.ok, alignItems: 'center', justifyContent: 'center' },
  okT: { fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 12 },
  okP: { color: C.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  tkId: { marginTop: 14, backgroundColor: '#e7f2ff', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 12 },
  tkIdT: { color: C.p, fontWeight: '900', letterSpacing: 2, fontSize: 16 },
  ph: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 20, padding: 14 },
  av: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' },
  avBig: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' },
  avT: { color: '#fff', fontWeight: '900', fontSize: 22 },
  pn: { fontSize: 18, fontWeight: '900', color: C.ink },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: '#e7f2ff', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 8, marginTop: 6 },
  badgeT: { color: C.p, fontSize: 11, fontWeight: '800' },
  link: { color: C.p, fontWeight: '800', fontSize: 14 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 12 },
  stat: { flex: 1, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  statN: { fontSize: 22, fontWeight: '900', color: C.p },
  statL: { fontSize: 11.5, color: C.muted, fontWeight: '700', marginTop: 2 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 12, marginTop: 12 },
  nl: { fontSize: 10.5, fontWeight: '900', color: C.p, letterSpacing: 1.2 },
  foot: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 6 },
  mo: { flex: 1, backgroundColor: 'rgba(6,26,74,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  mc: { backgroundColor: '#fff', borderRadius: 22, padding: 20, width: '100%', maxWidth: 380 },
  lt: { fontSize: 24, fontWeight: '900', color: C.ink, marginBottom: 6 },
  fl: { fontSize: 14, fontWeight: '800', color: C.ink, marginTop: 16, marginBottom: 6 },
  inp: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12 },
  ti: { flex: 1, height: 50, color: C.ink, fontSize: 16 },
  pre: { color: C.ink, fontWeight: '800', fontSize: 16 },
  err2: { color: C.bad, fontSize: 12.5, marginTop: 4, fontWeight: '600' },
  cons: { flexDirection: 'row', gap: 10, marginTop: 18, alignItems: 'flex-start' },
  consT: { flex: 1, color: C.ink, fontSize: 12.5, lineHeight: 19 },
  ltabs: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 4, marginBottom: 14 },
  ltab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  ltabT: { fontWeight: '800', color: C.ink, fontSize: 13 },
  lintro: { color: C.muted, lineHeight: 21, fontSize: 14 },
  lsum: { backgroundColor: '#e7f2ff', borderRadius: 14, padding: 12, marginTop: 12 },
  lsumH: { fontWeight: '900', color: C.p, marginBottom: 4 },
  lsumT: { color: C.ink, lineHeight: 20, fontSize: 13.5 },
  lh: { fontSize: 16, fontWeight: '900', color: C.ink },
  lp: { color: '#2a3b63', fontSize: 14, lineHeight: 21, marginTop: 6 },
  gate: { backgroundColor: '#fff', borderRadius: 22, padding: 24, alignItems: 'center', marginTop: 20 },
  gateIc: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  gateH: { fontSize: 20, fontWeight: '900', color: C.ink, marginTop: 14 },
  gateP: { color: C.muted, textAlign: 'center', marginTop: 6, marginBottom: 18, lineHeight: 20, fontSize: 13.5 },
  gBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, alignSelf: 'stretch', minHeight: 52, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cdd9ee' },
  gBtnT: { fontSize: 15.5, fontWeight: '800', color: '#1f2d4d' },
  gChip: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#e8f7ee', borderRadius: 14, padding: 12, marginTop: 6 },
})

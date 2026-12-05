// Booking flow: choose game -> date & time -> confirm -> payment (UPI QR / cash) -> processing -> ticket
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Animated, BackHandler, Image, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import * as ImagePicker from 'expo-image-picker'
import QRCode from 'react-native-qrcode-svg'
import { C, IMG, shadow } from './theme'
import { AgeNote, Btn, Chip, GameTile, LegalNote } from './ui'
import { useApp } from './store'
import { reasonText } from './supabase'
import { PrinterTicket, TicketDock } from './Ticket'
import {
  BOOK_CATS, CLOSE, COUPONS, GAMES, OPEN, QR_SECS, UPI_ID, UPI_NAME, bkhs, calc, checkCoupon, dk, dlabel, dlong, gmax,
  monShort, newId, nextDays, rate, rs, slotOk, tokenFor, trange, wdShort,
} from './data'

const newRef = () => 'HG' + Math.random().toString(36).slice(2, 8).toUpperCase()
const paise = () => Math.round(1 + Math.floor(Math.random() * 99)) / 100

export function BookFlow({ navigation, route }) {
  const app = useApp()
  // busy slots of everybody (from the database) + my own bookings
  const taken = app.slots && app.slots.length ? app.slots.concat(app.bookings) : app.bookings
  const gi0 = route.params && route.params.gi != null ? route.params.gi : -1
  const [B, setB] = useState(() => ({
    step: gi0 >= 0 ? 2 : 1, gi: gi0, date: dk(new Date()), time: null, hrs: 1,
    pl: gi0 >= 0 ? Math.min(2, gmax(GAMES[gi0])) : 1, note: '', cat: gi0 >= 0 ? GAMES[gi0].c : 'Console',
    coupon: null, method: 'upi', extra: 0, done: null, adult: false,
  }))
  const [gw, setGw] = useState(false)
  const [cp, setCp] = useState(false)
  const [proc, setProc] = useState(null)
  const [err, setErr] = useState('')
  const Bref = useRef(B)
  Bref.current = B
  const pend = useRef(false)

  const upd = (patch) => {
    const n = { ...B, ...patch }
    if (n.time !== null && !slotOk(n.time, n, taken)) n.time = null
    setErr('')
    setB(n)
  }

  const goTab = (screen) => navigation.navigate('Tabs', { screen })

  // coupon that stops being valid (date/time/players changed) is removed
  useEffect(() => {
    if (B.coupon && !checkCoupon(B.coupon, B).ok) setB((b) => ({ ...b, coupon: null }))
  }, [B.coupon, B.date, B.time, B.hrs, B.pl, B.gi])

  // after login, continue to the confirm step
  useEffect(() => {
    if (app.loggedIn && pend.current) { pend.current = false; setB((b) => ({ ...b, step: 3 })) }
  }, [app.loggedIn])

  useEffect(() => {
    if (Platform.OS !== 'android') return
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!navigation.isFocused()) return false
      const b = Bref.current
      if (b.done) { navigation.navigate('Tabs', { screen: 'Home' }); return true }
      if (b.step > 1) { setB({ ...b, step: b.step - 1 }); return true }
      return false
    })
    return () => h.remove()
  }, [])

  const x = B.gi >= 0 ? GAMES[B.gi] : null
  const bill = calc(B)
  const maxPl = x ? gmax(x) : 1

  const back = () => {
    if (B.done) return goTab('Home')
    if (B.step > 1) return upd({ step: B.step - 1 })
    navigation.goBack()
  }

  const finalize = (pay) => {
    const b = Bref.current
    const g = GAMES[b.gi]
    if (!slotOk(b.time, b, taken)) {
      setGw(false)
      setB({ ...b, step: 2, time: null })
      setErr('That slot is no longer available. Pick another.')
      return
    }
    const id = newId()
    const rec = {
      id, token: tokenFor(b.date, id), gn: g.n, date: b.date, h: b.time, hrs: b.hrs, pl: b.pl,
      total: pay.total, subtotal: pay.subtotal, discount: pay.discount, coupon: pay.coupon,
      method: pay.method, paymentStatus: pay.status, txn: pay.txn || '', shot: pay.shot || '',
      name: app.name, phone: app.phone, note: b.note, st: 'confirmed', venue: 'Heritage Gaming Cafe',
      createdAt: Date.now(), ts: Date.now(),
    }
    setGw(false)
    setProc(rec)
    const saving = app.saveBooking(rec) // saved in the database; the server re-checks slot, price, block and maintenance
    setTimeout(async () => {
      const res = await saving
      setProc(null)
      if (!res.ok) {
        setB((cur) => ({ ...cur, step: 2, time: null }))
        setErr(reasonText(res.reason))
        return
      }
      setB((cur) => ({ ...cur, done: rec }))
    }, 3000)
  }

  const payNow = () => {
    if (B.method === 'upi') { setGw(true); return }
    finalize({ total: bill.t - bill.d, subtotal: bill.t, discount: bill.d, coupon: bill.d ? B.coupon : null, method: 'Cash on counter', status: 'Pending' })
  }

  const next = () => {
    if (B.step === 1) { if (B.gi < 0) return; return upd({ step: 2 }) }
    if (B.step === 2) {
      if (B.time === null) return
      if (!app.loggedIn) { pend.current = true; navigation.navigate('Login'); return }
      return upd({ step: 3 })
    }
    if (B.step === 3) { if (!B.adult) return; return upd({ step: 4, extra: B.extra || paise() }) }
    if (B.step === 4) return payNow()
  }

  // ---------- finished: show the pass ----------
  if (B.done) {
    const r = B.done
    const pending = r.method === 'UPI' && r.paymentStatus === 'Pending'
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <View style={s.okHead}>
            <View style={s.okIc}><Ionicons name="checkmark" size={26} color="#fff" /></View>
            <Text style={s.okT}>Booking confirmed</Text>
            <Text style={s.okS}>Your pass is being printed</Text>
          </View>
          <PrinterTicket r={r} />
          <TicketDock r={r} />
          {pending ? (
            <View style={s.pdn}>
              <Ionicons name="time-outline" size={22} color={C.gold} />
              <View style={{ flex: 1 }}>
                <Text style={s.pdnT}>Payment pending verification</Text>
                <Text style={s.pdnP}>Your slot is reserved. The cafe team will verify your UPI payment against their statement. It will show as Paid in Bookings once verified.</Text>
              </View>
            </View>
          ) : null}
          <Text style={s.note}>
            Show this card at the cafe or scan the barcode (token number). Please arrive 5 minutes early.
            {pending ? '' : ' Payment: ' + (r.method || 'Cash on counter') + ' · ' + (r.paymentStatus || 'Pending') + '.'}
          </Text>
          <Btn label="View My Bookings" onPress={() => goTab('Bookings')} style={{ marginTop: 6 }} />
          <Btn label="Back to Home" kind="ghost" onPress={() => goTab('Home')} style={{ marginTop: 10 }} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  const STEPS = ['Choose a game', 'Date and time', 'Confirm booking', 'Payment']

  // ---------- footer ----------
  let fSub = '', fBig = '', fDis = false, fBtn = 'Continue'
  if (B.step === 1) { fSub = x ? x.n : 'No game selected'; fBig = x ? rs(bill.r) + '/hr' : '\u2014'; fDis = !x }
  else if (B.step === 2) { fSub = B.time !== null ? dlabel(B.date) + ', ' + bkhs(B.time) + ' \u2013 ' + bkhs(B.time + B.hrs) : 'Pick a start time'; fBig = rs(bill.t); fDis = B.time === null }
  else if (B.step === 3) { fSub = B.adult ? 'Total' : 'Confirm 18+ to continue'; fBig = rs(bill.t); fDis = !B.adult }
  else { fSub = 'Amount to pay'; fBig = rs(bill.total); fBtn = B.method === 'cafe' ? 'Confirm booking' : 'Pay ' + rs(bill.total) }

  const days = nextDays(7)

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View style={s.hd}>
        <Pressable onPress={back} style={s.back} hitSlop={8} accessibilityLabel="Back"><Ionicons name="chevron-back" size={22} color={C.ink} /></Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.hdSub}>Step {B.step} of 4</Text>
          <Text style={s.hdT}>{STEPS[B.step - 1]}</Text>
        </View>
      </View>
      <View style={s.prog}>
        {[1, 2, 3, 4].map((n) => (
          <Pressable key={n} style={[s.seg, n <= B.step && { backgroundColor: C.p }]} onPress={() => n < B.step && upd({ step: n })} />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {B.step <= 2 ? <AgeNote go={(k) => navigation.navigate('Legal', { k })} /> : null}
        {/* ---- step 1 ---- */}
        {B.step === 1 ? (
          <>
            <View style={s.tabs}>
              {BOOK_CATS.map((c) => (
                <Pressable key={c} style={[s.tab, B.cat === c && s.tabOn]} onPress={() => upd({ cat: c })}>
                  <Text style={[s.tabT, B.cat === c && { color: '#fff' }]}>{c}</Text>
                </Pressable>
              ))}
            </View>
            {GAMES.map((g, i) => {
              if (g.c !== B.cat) return null
              const on = i === B.gi
              return (
                <Pressable key={g.n} style={[s.gRow, on && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => upd({ gi: i, pl: Math.min(B.pl, gmax(g)) })}>
                  <GameTile g={g} size={54} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.gN}>{g.n}</Text>
                    <Text style={s.gM}>{rs(rate(g))}/hr · {String(g.pl).replace('-', '\u2013')} players</Text>
                  </View>
                  {on ? <Ionicons name="checkmark-circle" size={24} color={C.p} /> : null}
                </Pressable>
              )
            })}
          </>
        ) : null}

        {/* ---- step 2 ---- */}
        {B.step === 2 && x ? (
          <>
            <View style={s.gRow}>
              <GameTile g={x} size={54} />
              <View style={{ flex: 1 }}>
                <Text style={s.gN}>{x.n}</Text>
                <Text style={s.gM}>{rs(bill.r)}/hr · {x.g}</Text>
              </View>
              <Pressable onPress={() => upd({ step: 1 })}><Text style={s.link}>Change</Text></Pressable>
            </View>

            <View style={s.lbRow}><Text style={s.lb}>Date</Text><Text style={s.lbS}>{dlong(B.date)}</Text></View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {days.map(({ key, d, j }) => {
                const on = key === B.date
                return (
                  <Pressable key={key} style={[s.day, on && s.dayOn]} onPress={() => upd({ date: key })}>
                    <Text style={[s.dayS, on && { color: '#dbe8ff' }]}>{j === 0 ? 'Today' : wdShort(d)}</Text>
                    <Text style={[s.dayB, on && { color: '#fff' }]}>{d.getDate()}</Text>
                    <Text style={[s.dayS, on && { color: '#dbe8ff' }]}>{monShort(d)}</Text>
                  </Pressable>
                )
              })}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 14, marginTop: 20 }}>
              <View style={{ flex: 1 }}>
                <Text style={s.lb}>Duration</Text>
                <View style={s.seg4}>
                  {[1, 2, 3, 4].map((n) => (
                    <Pressable key={n} style={[s.segB, n === B.hrs && s.segBOn]} onPress={() => upd({ hrs: n })}>
                      <Text style={[s.segT, n === B.hrs && { color: '#fff' }]}>{n} hr</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View>
                <View style={s.lbRow}><Text style={s.lb}>Players</Text><Text style={s.lbS}>Max {maxPl}</Text></View>
                <View style={s.stepper}>
                  <Pressable disabled={B.pl <= 1} onPress={() => upd({ pl: Math.max(1, B.pl - 1) })} style={[s.stepB, B.pl <= 1 && { opacity: 0.35 }]}><Ionicons name="remove" size={18} color={C.p} /></Pressable>
                  <Text style={s.stepN}>{B.pl}</Text>
                  <Pressable disabled={B.pl >= maxPl} onPress={() => upd({ pl: Math.min(maxPl, B.pl + 1) })} style={[s.stepB, B.pl >= maxPl && { opacity: 0.35 }]}><Ionicons name="add" size={18} color={C.p} /></Pressable>
                </View>
              </View>
            </View>

            <View style={s.lbRow}><Text style={s.lb}>Start time</Text><Text style={s.lbS}>Open {bkhs(OPEN)} to {bkhs(CLOSE)}</Text></View>
            {(() => {
              const hrsList = []
              for (let h = OPEN; h < CLOSE; h++) hrsList.push(h)
              const any = hrsList.some((h) => slotOk(h, B, taken))
              if (!any) return <Text style={s.none}>No slots left for this day. Pick another date.</Text>
              return (
                <View style={s.slots}>
                  {hrsList.map((h) => (
                    <Chip key={h} on={B.time === h} disabled={!slotOk(h, B, taken)} onPress={() => upd({ time: h })}>{bkhs(h)}</Chip>
                  ))}
                </View>
              )
            })()}
          </>
        ) : null}

        {/* ---- step 3 ---- */}
        {B.step === 3 && x ? (
          <>
            <View style={[s.card, shadow, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
              <View style={s.av}><Text style={s.avT}>{(app.name || 'G').charAt(0).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.gN}>{app.name}</Text>
                <Text style={s.gM}>+91 {app.phone.slice(0, 5)} {app.phone.slice(5)}</Text>
              </View>
            </View>
            <View style={[s.card, shadow]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <GameTile g={x} size={54} />
                <View style={{ flex: 1 }}>
                  <Text style={s.gN}>{x.n}</Text>
                  <Text style={s.gM}>{rs(bill.r)}/hr · {x.g}</Text>
                </View>
                <Pressable onPress={() => upd({ step: 2 })}><Text style={s.link}>Edit</Text></Pressable>
              </View>
              <View style={s.facts}>
                <View style={s.f}><Text style={s.fL}>Date</Text><Text style={s.fV}>{dlabel(B.date)}</Text></View>
                <View style={s.f}><Text style={s.fL}>{B.hrs} {B.hrs === 1 ? 'hour' : 'hours'}</Text><Text style={s.fV}>{bkhs(B.time) + ' \u2013 ' + bkhs(B.time + B.hrs)}</Text></View>
                <View style={s.f}><Text style={s.fL}>Players</Text><Text style={s.fV}>{B.pl}</Text></View>
              </View>
            </View>
            <Text style={s.lb}>Note <Text style={{ fontWeight: '500', color: C.muted }}>(optional)</Text></Text>
            <View style={s.inWrap}>
              <Ionicons name="create-outline" size={18} color={C.muted} />
              <TextInput style={s.input} value={B.note} onChangeText={(v) => setB({ ...B, note: v })} placeholder="Anything we should know?" placeholderTextColor="#98a6c4" maxLength={120} />
            </View>
            <Pressable style={[s.ageBox, B.adult && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => setB({ ...B, adult: !B.adult })}>
              <Ionicons name={B.adult ? 'checkbox' : 'square-outline'} size={26} color={B.adult ? C.p : C.muted} />
              <Text style={s.ageBoxT}>
                I confirm that I am <Text style={{ fontWeight: '900' }}>18 years of age or older</Text> and that every player in this booking is an adult. I understand that the cafe may ask for a valid ID with date of birth at the counter and can refuse entry to anyone under 18. See the{' '}
                <Text style={{ color: C.p, fontWeight: '800' }} onPress={() => navigation.navigate('Legal', { k: 'children' })}>Children’s Data &amp; Age Policy</Text>.
              </Text>
            </Pressable>
            {!B.adult ? <Text style={s.ageHint}>Tick the box above to continue. It is not selected automatically.</Text> : null}
            <View style={s.hint}>
              <Ionicons name="wallet-outline" size={20} color={C.p} />
              <Text style={s.hintT}>{rs(bill.r)} × {B.hrs} {B.hrs === 1 ? 'hour' : 'hours'}. Choose how to pay on the next step.</Text>
            </View>
          </>
        ) : null}

        {/* ---- step 4 ---- */}
        {B.step === 4 && x ? (
          <>
            <View style={[s.card, shadow]}>
              <View style={s.billHd}><Ionicons name="receipt-outline" size={18} color={C.p} /><Text style={s.billT}>Bill details</Text></View>
              <Bill l="Rate" v={rs(bill.r) + ' × ' + B.hrs + (B.hrs === 1 ? ' hour' : ' hours')} />
              <Bill l="Subtotal" v={rs(bill.t)} />
              {bill.d ? <Bill l={'Coupon ' + B.coupon} v={'\u2212 ' + rs(bill.d)} green /> : null}
              {bill.ex ? <Bill l="Payment adjustment" v={'+ ' + rs(bill.ex)} /> : null}
              <Bill l="Total to pay" v={rs(bill.total)} total />
            </View>

            {B.coupon && bill.d ? (
              <View style={[s.card, shadow, s.cpOn]}>
                <Ionicons name="checkmark-circle" size={22} color={C.ok} />
                <View style={{ flex: 1 }}>
                  <Text style={s.gN}>{B.coupon}</Text>
                  <Text style={s.gM}>Applied. You save {rs(bill.d)}</Text>
                </View>
                <Pressable onPress={() => upd({ coupon: null })} hitSlop={8}><Ionicons name="close" size={22} color={C.muted} /></Pressable>
              </View>
            ) : (
              <Pressable style={[s.card, shadow, { flexDirection: 'row', alignItems: 'center', gap: 12 }]} onPress={() => setCp(true)}>
                <View style={s.cpIc}><Ionicons name="pricetag-outline" size={18} color={C.p} /></View>
                <Text style={[s.gN, { flex: 1 }]}>Apply coupon</Text>
                <Ionicons name="chevron-forward" size={18} color={C.muted} />
              </Pressable>
            )}

            <View style={[s.card, shadow]}>
              <Text style={s.billT}>Pay with</Text>
              {[['upi', 'phone-portrait-outline', 'UPI', 'Scan QR & pay'], ['cafe', 'cash-outline', 'Cash on counter', 'Pay at the cafe']].map(([k, ic, a, b]) => {
                const on = B.method === k
                return (
                  <Pressable key={k} style={[s.pm, on && { borderColor: C.p, backgroundColor: '#f1f7ff' }]} onPress={() => upd({ method: k })}>
                    <Ionicons name={ic} size={22} color={on ? C.p : C.muted} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.gN}>{a}</Text>
                      <Text style={s.gM}>{b}</Text>
                    </View>
                    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.p : C.line} />
                  </Pressable>
                )
              })}
              <View style={s.nt}>
                <Ionicons name="information-circle-outline" size={18} color={C.p} />
                <Text style={s.ntT}>
                  {B.method === 'cafe'
                    ? 'Slot is reserved. Pay at the counter. Payment stays pending until then.'
                    : 'A QR for ' + rs(bill.total) + ' opens next. It is valid for 2 minutes. A UPI payment is not refunded if you cancel. '}
                  {B.method === 'cafe' ? null : <Text style={{ color: C.p, fontWeight: '700' }} onPress={() => navigation.navigate('Legal', { k: 'refund' })}>Refund Policy</Text>}
                </Text>
              </View>
            </View>
            <LegalNote verb="continuing" go={(k) => navigation.navigate('Legal', { k })} />
          </>
        ) : null}

        {err ? <Text style={s.err}>{err}</Text> : null}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={s.foot}>
        <View style={s.footIn}>
          <View style={{ flex: 1 }}>
            <Text style={s.fSub} numberOfLines={1}>{fSub}</Text>
            <Text style={s.fBig}>{fBig}</Text>
          </View>
          <Btn label={fBtn} onPress={next} disabled={fDis} style={{ minWidth: 150 }} />
        </View>
      </SafeAreaView>

      <CouponSheet open={cp} B={B} onClose={() => setCp(false)} onApply={(c) => { upd({ coupon: c }); setCp(false) }} />
      {gw ? (
        <Gateway
          B={B}
          onClose={() => setGw(false)}
          onDone={(pay) => finalize(pay)}
          onLegal={(k) => { setGw(false); navigation.navigate('Legal', { k }) }}
        />
      ) : null}
      <Processing rec={proc} />
    </SafeAreaView>
  )
}

function Bill({ l, v, total, green }) {
  return (
    <View style={[s.bill, total && { borderTopWidth: 1, borderTopColor: C.line, marginTop: 6, paddingTop: 10 }]}>
      <Text style={[s.billL, total && { fontWeight: '900', color: C.ink, fontSize: 16 }]}>{l}</Text>
      <Text style={[s.billV, green && { color: C.ok }, total && { fontSize: 18 }]}>{v}</Text>
    </View>
  )
}

// ---------- coupon bottom sheet ----------
function CouponSheet({ open, B, onClose, onApply }) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => { if (open) { setCode(''); setMsg('') } }, [open])
  const apply = (c) => {
    const k = (c || code).trim().toUpperCase()
    if (!k) { setMsg('Enter a coupon code'); return }
    const v = checkCoupon(k, B)
    if (!v.ok) { setMsg(v.why === 'Invalid code' ? 'This coupon code is not valid' : 'Not applicable: ' + v.why); return }
    onApply(k)
  }
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.ov} onPress={onClose} />
      <SafeAreaView edges={['bottom']} style={s.sheet}>
        <View style={s.grab} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={s.shT}>Apply coupon</Text>
          <Pressable onPress={onClose} hitSlop={8}><Ionicons name="close" size={24} color={C.ink} /></Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <View style={[s.inWrap, { flex: 1, marginTop: 0 }]}>
            <Ionicons name="pricetag-outline" size={18} color={C.muted} />
            <TextInput style={s.input} value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setMsg('') }} placeholder="Enter coupon code" placeholderTextColor="#98a6c4" autoCapitalize="characters" autoCorrect={false} onSubmitEditing={() => apply()} />
          </View>
          <Btn label="Apply" onPress={() => apply()} style={{ minHeight: 48 }} />
        </View>
        {msg ? <Text style={s.err}>{msg}</Text> : null}
        <ScrollView style={{ maxHeight: 360, marginTop: 10 }}>
          {COUPONS.map((o) => {
            const v = checkCoupon(o.c, B)
            return (
              <View key={o.c} style={[s.of, !v.ok && { opacity: 0.6 }]}>
                <View style={s.cd}><Text style={s.cdT}>{o.c}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.gN}>{o.t}</Text>
                  <Text style={[s.gM, v.ok && { color: C.ok, fontWeight: '700' }]}>{v.ok ? 'You save ' + rs(v.d) : v.why}</Text>
                </View>
                {v.ok ? <Pressable onPress={() => apply(o.c)}><Text style={s.link}>Apply</Text></Pressable> : <Text style={s.nope}>Not eligible</Text>}
              </View>
            )
          })}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

// ---------- UPI payment gateway (QR, timer, reference / screenshot) ----------
function Gateway({ B, onClose, onDone, onLegal }) {
  const [phase, setPhase] = useState('qr') // qr | txn | submitting | pending | failed
  const [ref, setRef] = useState(newRef)
  const [extra, setExtra] = useState(B.extra || paise())
  const [exp, setExp] = useState(() => Date.now() + QR_SECS * 1000)
  const [left, setLeft] = useState(QR_SECS)
  const [sum, setSum] = useState(false)
  const [txn, setTxn] = useState('')
  const [shot, setShot] = useState(null)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const finished = useRef(false)
  const payRef = useRef(null)

  const bill = calc({ ...B, method: 'upi', extra })
  const link = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${bill.total.toFixed(2)}&cu=INR&tn=${ref}`

  useEffect(() => {
    if (phase !== 'qr') return
    const tick = () => {
      const sLeft = Math.max(0, Math.ceil((exp - Date.now()) / 1000))
      setLeft(sLeft)
      if (sLeft === 0) setPhase('failed')
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [phase, exp])

  const retry = () => {
    setRef(newRef()); setExtra(paise()); setExp(Date.now() + QR_SECS * 1000); setLeft(QR_SECS)
    setTxn(''); setShot(null); setErr(''); setPhase('qr')
  }

  const copyUpi = async () => {
    try { await Clipboard.setStringAsync(UPI_ID) } catch (e) {}
    setCopied(true); setTimeout(() => setCopied(false), 1600)
  }
  const openApp = () => {
    Linking.openURL(link).catch(() => Alert.alert('No UPI app found', 'Scan the QR code from your UPI app instead.'))
  }

  const pick = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6 })
      if (!res.canceled && res.assets && res.assets[0]) { setShot(res.assets[0]); setErr('') }
    } catch (e) { setErr('Could not read this image') }
  }

  const finish = () => {
    if (finished.current) return
    finished.current = true
    doneRef.current(payRef.current)
  }

  const submit = () => {
    const tx = txn.trim()
    if (!tx && !shot) { setErr('Add the UPI reference number or upload a payment screenshot'); return }
    if (tx && !/^[A-Z0-9]{12,22}$/.test(tx)) { setErr('Enter a valid reference number (12 to 22 characters)'); return }
    payRef.current = { total: bill.total, subtotal: bill.t, discount: bill.d, coupon: bill.d ? B.coupon : null, method: 'UPI', status: 'Pending', txn: tx, shot: shot ? shot.uri : '' }
    setPhase('submitting')
    setTimeout(() => { setPhase('pending'); setTimeout(finish, 9000) }, 1600)
  }

  const rows = (
    <View style={s.gwSm}>
      <GRow a="Game" b={GAMES[B.gi].n} />
      <GRow a="Date" b={dlabel(B.date)} />
      <GRow a="Time" b={trange(B.time, B.hrs)} />
      <GRow a="Players" b={String(B.pl)} />
      <GRow a="Subtotal" b={rs(bill.t)} />
      {bill.d ? <GRow a={'Coupon ' + B.coupon} b={'\u2212 ' + rs(bill.d)} green /> : null}
      {bill.ex ? <GRow a="Payment adjustment" b={'+ ' + rs(bill.ex)} /> : null}
      <GRow a="Total" b={rs(bill.total)} bold />
    </View>
  )

  return (
    <Modal visible animationType="slide" onRequestClose={() => (phase === 'txn' ? setPhase('qr') : phase === 'qr' ? onClose() : null)}>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
        {phase !== 'submitting' && phase !== 'pending' ? (
          <View style={s.gwHd}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable onPress={() => (phase === 'txn' ? setPhase('qr') : onClose())} style={s.back} hitSlop={8}><Ionicons name="arrow-back" size={20} color={C.ink} /></Pressable>
              <Image source={IMG.logo} style={{ width: 34, height: 34, borderRadius: 8 }} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <Text style={s.gN}>Heritage Gaming Cafe</Text>
                <Text style={s.gM}>Order #{ref}</Text>
              </View>
              <View style={s.secure}><Ionicons name="lock-closed" size={12} color={C.ok} /><Text style={s.secureT}>Secure</Text></View>
            </View>
            <View style={s.amRow}>
              <View>
                <Text style={s.gM}>Amount payable</Text>
                <Text style={s.amT}>{rs(bill.total)}</Text>
              </View>
              <Pressable onPress={() => setSum(!sum)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={s.link}>Order summary</Text>
                <Ionicons name={sum ? 'chevron-up' : 'chevron-down'} size={16} color={C.p} />
              </Pressable>
            </View>
            {sum ? rows : null}
            {phase === 'qr' ? (
              <View style={[s.sess, left <= 30 && { backgroundColor: '#fdecea' }]}>
                <Ionicons name="time-outline" size={16} color={left <= 30 ? C.bad : C.p} />
                <Text style={[s.sessT, left <= 30 && { color: C.bad }]}>Complete the payment within <Text style={{ fontWeight: '900' }}>{Math.floor(left / 60)}:{('0' + (left % 60)).slice(-2)}</Text></Text>
                <View style={s.pgBg}><View style={[s.pg, { width: (left / QR_SECS) * 100 + '%', backgroundColor: left <= 30 ? C.bad : C.p }]} /></View>
              </View>
            ) : null}
          </View>
        ) : null}

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
          {phase === 'qr' ? (
            <>
              <Text style={s.lb}>Payment options</Text>
              <View style={[s.card, shadow, { alignItems: 'center' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' }}>
                  <View style={s.cpIc}><Ionicons name="phone-portrait-outline" size={18} color={C.p} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.gN}>UPI</Text>
                    <Text style={s.gM}>Scan the QR code and pay from your UPI app</Text>
                  </View>
                  <Ionicons name="radio-button-on" size={22} color={C.p} />
                </View>
                <Text style={[s.gM, { marginTop: 14 }]}>Scan this QR code with any UPI app</Text>
                <View style={s.qr}><QRCode value={link} size={190} backgroundColor="#fff" color="#0b1f4d" /></View>
                {Platform.OS !== 'web' ? <Btn label="Open UPI app" icon="open-outline" kind="soft" onPress={openApp} style={{ alignSelf: 'stretch', marginBottom: 10 }} /> : null}
                <View style={s.upiId}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.gM}>UPI ID</Text>
                    <Text style={s.gN}>{UPI_ID}</Text>
                  </View>
                  <Pressable onPress={copyUpi} style={s.cpBtn}>
                    <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={C.p} />
                    <Text style={s.link}>{copied ? 'Copied' : 'Copy'}</Text>
                  </Pressable>
                </View>
              </View>
              <View style={[s.card, { opacity: 0.55, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                <View style={s.cpIc}><Ionicons name="card-outline" size={18} color={C.muted} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.gN}>Cards, netbanking and wallets</Text>
                  <Text style={s.gM}>Not available for this merchant</Text>
                </View>
              </View>
              <View style={s.nt}>
                <Ionicons name="lock-closed-outline" size={16} color={C.p} />
                <Text style={s.ntT}>You pay the cafe directly from your own UPI app. No card or bank details are entered here.</Text>
              </View>
              <Btn label="I have completed the payment" onPress={() => { setErr(''); setPhase('txn') }} style={{ marginTop: 16 }} />
              <Text style={s.gwNt}>The order fails if the payment is not completed in time</Text>
              <LegalNote verb="paying" go={onLegal} />
            </>
          ) : null}

          {phase === 'txn' ? (
            <>
              <Text style={s.lb}>Confirm your payment</Text>
              <View style={[s.card, shadow]}>
                <View style={s.nt}>
                  <Ionicons name="information-circle-outline" size={18} color={C.p} />
                  <Text style={s.ntT}>Add <Text style={{ fontWeight: '800' }}>any one</Text> of the two to confirm. Both are not needed.</Text>
                </View>
                <Text style={[s.lb, { fontSize: 13 }]}>Option 1: UPI reference number</Text>
                <View style={[s.inWrap, err && !shot && { borderColor: C.bad }]}>
                  <Ionicons name="pricetag-outline" size={18} color={C.muted} />
                  <TextInput style={s.input} value={txn} onChangeText={(v) => { setTxn(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase()); setErr('') }} placeholder="12-digit reference number" placeholderTextColor="#98a6c4" autoCapitalize="characters" autoCorrect={false} maxLength={22} />
                </View>
                <Text style={s.or}>— or —</Text>
                <Text style={[s.lb, { fontSize: 13 }]}>Option 2: Payment screenshot</Text>
                {shot ? (
                  <View style={s.shot}>
                    <Image source={{ uri: shot.uri }} style={s.shotImg} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name="checkmark-circle" size={18} color={C.ok} /><Text style={s.gN}>Screenshot added</Text></View>
                      <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
                        <Pressable onPress={pick}><Text style={s.link}>Change</Text></Pressable>
                        <Pressable onPress={() => setShot(null)}><Text style={[s.link, { color: C.bad }]}>Remove</Text></Pressable>
                      </View>
                    </View>
                  </View>
                ) : (
                  <Pressable style={s.up} onPress={pick}>
                    <Ionicons name="cloud-upload-outline" size={24} color={C.p} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.gN}>Upload screenshot</Text>
                      <Text style={s.gM}>JPG or PNG from your gallery</Text>
                    </View>
                  </Pressable>
                )}
                {err ? <Text style={s.err}>{err}</Text> : null}
                <View style={{ marginTop: 14 }}>
                  {['Open your UPI app and go to payment history', 'Open the payment of ' + rs(bill.total) + ' to Heritage Gaming Cafe', 'Copy the UPI reference number, or take a screenshot of the success screen'].map((tx, i) => (
                    <Text key={i} style={s.step}>{i + 1}. {tx}</Text>
                  ))}
                </View>
              </View>
              <View style={s.nt}>
                <Ionicons name="information-circle-outline" size={16} color={C.p} />
                <Text style={s.ntT}>The cafe checks your payment against their UPI statement. Your slot stays reserved meanwhile.</Text>
              </View>
              <Btn label="Confirm payment" icon="lock-closed-outline" onPress={submit} style={{ marginTop: 16 }} />
            </>
          ) : null}

          {phase === 'submitting' ? (
            <View style={s.center}>
              <Animated.View><Ionicons name="hourglass-outline" size={44} color={C.p} /></Animated.View>
              <Text style={s.cT}>Submitting your payment</Text>
              <Text style={s.gM}>Please do not close or go back</Text>
            </View>
          ) : null}

          {phase === 'pending' ? (
            <View style={{ alignItems: 'center', paddingTop: 20 }}>
              <View style={[s.bigIc, { backgroundColor: C.goldBg }]}><Ionicons name="time-outline" size={36} color={C.gold} /></View>
              <Text style={s.cT}>Payment pending verification</Text>
              <Text style={s.cP}>Thank you. We have received your payment details. The Heritage team will verify your payment against the UPI statement. Your slot stays reserved while we check.</Text>
              <View style={[s.card, shadow, { alignSelf: 'stretch' }]}>
                <GRow a="Amount" b={rs(bill.total)} />
                <GRow a="Paid to" b="Heritage Gaming Cafe" />
                {txn ? <GRow a="UPI reference" b={txn} /> : null}
                {shot ? <GRow a="Screenshot" b="Uploaded" /> : null}
                <GRow a="Order ID" b={'#' + ref} />
                <GRow a="Status" b="Pending verification" amber />
              </View>
              {[['Payment details received', 'Your reference has been recorded', true], ['Cafe verifies your payment', 'Checked against the cafe UPI statement', false], ['Payment confirmed', 'Status changes to Paid in Bookings', false]].map(([a, b, d], i) => (
                <View key={i} style={s.tl}>
                  <Ionicons name={d ? 'checkmark-circle' : i === 1 ? 'ellipse' : 'ellipse-outline'} size={20} color={d ? C.ok : i === 1 ? C.gold : C.line} />
                  <View style={{ flex: 1 }}><Text style={s.gN}>{a}</Text><Text style={s.gM}>{b}</Text></View>
                </View>
              ))}
              <Btn label="View my booking pass" onPress={finish} style={{ alignSelf: 'stretch', marginTop: 18 }} />
              <Text style={[s.gM, { marginTop: 8 }]}>Opening your booking pass automatically</Text>
            </View>
          ) : null}

          {phase === 'failed' ? (
            <View style={{ alignItems: 'center', paddingTop: 20 }}>
              <View style={[s.bigIc, { backgroundColor: '#fdecea' }]}><Ionicons name="close" size={38} color={C.bad} /></View>
              <Text style={s.cT}>Payment failed</Text>
              <Text style={s.cP}>The payment time ran out, so your order was not placed.</Text>
              <View style={[s.card, shadow, { alignSelf: 'stretch' }]}>
                <GRow a="Amount" b={rs(bill.total)} />
                <GRow a="Order ID" b={'#' + ref} />
                <GRow a="Reason" b="Payment time expired" />
                <GRow a="Status" b="Order failed" />
              </View>
              <Btn label="Try again" onPress={retry} style={{ alignSelf: 'stretch', marginTop: 12 }} />
              <Btn label="Back to booking" kind="ghost" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 10 }} />
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

function GRow({ a, b, green, bold, amber }) {
  return (
    <View style={s.gr}>
      <Text style={[s.billL, bold && { fontWeight: '900', color: C.ink }]}>{a}</Text>
      <Text style={[s.billV, green && { color: C.ok }, amber && { color: C.gold }, bold && { fontSize: 16 }]}>{b}</Text>
    </View>
  )
}

// ---------- "Processing payment" overlay ----------
function Processing({ rec }) {
  const w = useRef(new Animated.Value(0)).current
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!rec) return
    setI(0)
    w.setValue(0)
    Animated.timing(w, { toValue: 1, duration: 2900, useNativeDriver: false }).start()
    const id = setInterval(() => setI((n) => Math.min(2, n + 1)), 1000)
    return () => clearInterval(id)
  }, [rec])
  if (!rec) return null
  const pending = rec.method === 'UPI' && rec.paymentStatus === 'Pending'
  const steps = ['Verifying your details', 'Reserving your slot', 'Printing your pass']
  return (
    <Modal visible transparent animationType="fade">
      <View style={s.proc}>
        <Text style={s.procT}>Processing payment</Text>
        <Text style={s.procS}>Please don’t close or go back</Text>
        <View style={s.procTk}>
          <Text style={s.procBand}>HERITAGE GAMING CAFE</Text>
          <View style={{ padding: 14 }}>
            <PRow l="Game" v={rec.gn} />
            <PRow l="Date & time" v={dlabel(rec.date) + ' · ' + trange(rec.h, rec.hrs)} />
            <PRow l="Player" v={rec.name} />
            <Text style={[s.procStamp, pending && { color: C.gold, borderColor: C.gold }]}>{pending ? 'PENDING' : 'CONFIRMED'}</Text>
          </View>
        </View>
        <View style={s.procBar}><Animated.View style={[s.procFill, { width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} /></View>
        <Text style={s.procSt}>{steps[i]}…</Text>
      </View>
    </Modal>
  )
}
const PRow = ({ l, v }) => (
  <View style={{ marginBottom: 8 }}>
    <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>{l}</Text>
    <Text style={{ fontSize: 15, color: C.ink, fontWeight: '800' }}>{v}</Text>
  </View>
)

const s = StyleSheet.create({
  hd: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 8 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...shadow },
  hdSub: { fontSize: 12, color: C.muted, fontWeight: '700' },
  hdT: { fontSize: 20, fontWeight: '900', color: C.ink },
  prog: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, marginTop: 10 },
  seg: { flex: 1, height: 5, borderRadius: 3, backgroundColor: C.line },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 4, marginBottom: 14 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  tabOn: { backgroundColor: C.p },
  tabT: { fontWeight: '800', color: C.ink, fontSize: 13 },
  gRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 2, borderColor: 'transparent', ...shadow },
  gN: { fontWeight: '800', color: C.ink, fontSize: 15 },
  gM: { color: C.muted, fontSize: 12.5, marginTop: 2 },
  link: { color: C.p, fontWeight: '800', fontSize: 14 },
  lbRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 20, marginBottom: 10 },
  lb: { fontSize: 15, fontWeight: '800', color: C.ink, marginBottom: 6 },
  lbS: { fontSize: 12.5, color: C.muted, fontWeight: '600' },
  day: { width: 62, paddingVertical: 10, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center' },
  dayOn: { backgroundColor: C.p, borderColor: C.p },
  dayS: { fontSize: 11.5, color: C.muted, fontWeight: '700' },
  dayB: { fontSize: 22, color: C.ink, fontWeight: '900', marginVertical: 2 },
  seg4: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 4 },
  segB: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  segBOn: { backgroundColor: C.p },
  segT: { fontWeight: '800', color: C.ink, fontSize: 13 },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 4 },
  stepB: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  ageBox: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: '#fff', borderRadius: 16, borderWidth: 2, borderColor: C.line, padding: 12, marginTop: 14 },
  ageBoxT: { flex: 1, color: C.ink, fontSize: 12.5, lineHeight: 19 },
  ageHint: { color: C.bad, fontSize: 12, fontWeight: '700', marginTop: 6, marginBottom: 2 },
  stepN: { width: 34, textAlign: 'center', fontSize: 18, fontWeight: '900', color: C.ink },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  none: { backgroundColor: '#fff', padding: 16, borderRadius: 14, color: C.muted, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 12 },
  av: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' },
  avT: { color: '#fff', fontWeight: '900', fontSize: 18 },
  facts: { flexDirection: 'row', marginTop: 14, gap: 8 },
  f: { flex: 1, backgroundColor: '#f1f7ff', borderRadius: 12, padding: 10 },
  fL: { fontSize: 11, color: C.muted, fontWeight: '700' },
  fV: { fontSize: 13.5, color: C.ink, fontWeight: '800', marginTop: 3 },
  inWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, marginTop: 6 },
  input: { flex: 1, height: 48, color: C.ink, fontSize: 15 },
  hint: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: '#e7f2ff', borderRadius: 14, padding: 12, marginTop: 16 },
  hintT: { flex: 1, color: C.ink, fontSize: 13.5 },
  billHd: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  billT: { fontWeight: '900', color: C.ink, fontSize: 15, marginBottom: 4 },
  bill: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  billL: { color: C.muted, fontSize: 14, flexShrink: 1, paddingRight: 8 },
  billV: { color: C.ink, fontWeight: '800', fontSize: 14, textAlign: 'right', flexShrink: 1 },
  cpOn: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#effaf2' },
  cpIc: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  pm: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 2, borderColor: C.line, marginTop: 10 },
  nt: { flexDirection: 'row', gap: 8, backgroundColor: '#f1f7ff', borderRadius: 12, padding: 10, marginTop: 12, alignItems: 'flex-start' },
  ntT: { flex: 1, fontSize: 12.5, color: C.ink, lineHeight: 18 },
  err: { color: C.bad, fontWeight: '700', marginTop: 10, textAlign: 'center' },
  foot: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
  footIn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  fSub: { fontSize: 12, color: C.muted, fontWeight: '700' },
  fBig: { fontSize: 22, fontWeight: '900', color: C.ink },
  ov: { flex: 1, backgroundColor: 'rgba(6,26,74,0.45)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, marginBottom: 10 },
  shT: { fontSize: 18, fontWeight: '900', color: C.ink },
  of: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  cd: { backgroundColor: '#e7f2ff', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: C.p },
  cdT: { color: C.p, fontWeight: '900', fontSize: 11 },
  nope: { color: C.muted, fontSize: 12, fontWeight: '700' },
  gwHd: { backgroundColor: '#fff', padding: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#e8f7ee', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 8 },
  secureT: { color: C.ok, fontWeight: '800', fontSize: 11 },
  amRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  amT: { fontSize: 26, fontWeight: '900', color: C.ink },
  gwSm: { backgroundColor: '#f1f7ff', borderRadius: 12, padding: 10, marginTop: 8 },
  gr: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  sess: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, backgroundColor: '#e7f2ff', borderRadius: 12, padding: 10, marginTop: 10 },
  sessT: { color: C.p, fontWeight: '700', fontSize: 13, flex: 1 },
  pgBg: { width: '100%', height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden' },
  pg: { height: 4, borderRadius: 2 },
  qr: { padding: 12, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, marginVertical: 12 },
  upiId: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f7ff', borderRadius: 12, padding: 10, alignSelf: 'stretch' },
  cpBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8 },
  gwNt: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 8 },
  or: { textAlign: 'center', color: C.muted, marginVertical: 10, fontWeight: '700' },
  shot: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#f1f7ff', borderRadius: 12, padding: 10 },
  shotImg: { width: 64, height: 64, borderRadius: 10, backgroundColor: C.line },
  up: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: C.line, borderRadius: 14, padding: 14 },
  step: { color: C.muted, fontSize: 12.5, lineHeight: 20 },
  center: { alignItems: 'center', paddingTop: 120, gap: 8 },
  cT: { fontSize: 20, fontWeight: '900', color: C.ink, marginTop: 14, textAlign: 'center' },
  cP: { color: C.muted, textAlign: 'center', marginVertical: 10, lineHeight: 20 },
  bigIc: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  tl: { flexDirection: 'row', gap: 12, alignSelf: 'stretch', paddingVertical: 8, alignItems: 'flex-start' },
  proc: { flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', padding: 24 },
  procT: { color: '#fff', fontSize: 22, fontWeight: '900' },
  procS: { color: '#9db8f5', marginTop: 4, marginBottom: 22 },
  procTk: { width: '100%', maxWidth: 340, backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden' },
  procBand: { backgroundColor: C.p, color: '#fff', fontWeight: '900', letterSpacing: 1.2, fontSize: 12, padding: 10, textAlign: 'center' },
  procStamp: { alignSelf: 'flex-end', color: C.ok, borderWidth: 3, borderColor: C.ok, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2, fontWeight: '900', fontSize: 16, transform: [{ rotate: '-8deg' }] },
  procBar: { width: '100%', maxWidth: 340, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 26, overflow: 'hidden' },
  procFill: { height: 6, backgroundColor: C.cyan },
  procSt: { color: '#cfe0ff', marginTop: 12, fontWeight: '700' },
  okHead: { alignItems: 'center', marginBottom: 14 },
  okIc: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.ok, alignItems: 'center', justifyContent: 'center' },
  okT: { fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 10 },
  okS: { color: C.muted, marginTop: 2 },
  pdn: { flexDirection: 'row', gap: 10, backgroundColor: C.goldBg, borderRadius: 14, padding: 12, marginTop: 14 },
  pdnT: { fontWeight: '900', color: C.gold },
  pdnP: { color: '#7a4a0a', fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  note: { color: C.muted, fontSize: 12.5, lineHeight: 18, marginVertical: 14, textAlign: 'center' },
})

// App state: profile (login), bookings, support tickets, notification read-state.
// Saved on the phone with AsyncStorage (cache) and, when Supabase keys are set, synced with the Supabase database.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, AppState } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { COUPONS, DET, GAMES, POLICY_VERSION, isPast, validName, validPhone } from './data'
import {
  bootSession, configured, getSession, googleUser, insert, removeProof, reasonOf, rpc, select, signOut, storageUrl, uploadProof, upsert, userId,
} from './supabase'

const K = {
  name: 'hg_name', phone: 'hg_phone', bk: 'hg_bookings', consent: 'hg_consent',
  nread: 'hg_nread', nbase: 'hg_nbase', tk: 'hg_tickets', google: 'hg_google',
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const parse = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v } catch (e) { return d } }
const put = (k, v) => AsyncStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)).catch(() => {})
const COUPON_ALL = COUPONS.slice()
const DROP = ['SLOT_TAKEN', 'GAME_UNAVAILABLE', 'BAD_AMOUNT', 'BAD_COUPON'] // server said "never": remove local copy

// ---- database row <-> app record ----
const bkRow = (b, uid) => ({
  id: b.id, user_id: uid, token: b.token || null, game_name: b.gn, booking_date: b.date, start_hour: b.h, hours: b.hrs, players: b.pl,
  subtotal: b.subtotal != null ? b.subtotal : b.total, discount: b.discount || 0, total: b.total, coupon: b.coupon || null,
  method: b.method === 'UPI' ? 'UPI' : 'Cash on counter', txn_ref: b.txn || null, screenshot_path: b.shotPath || null,
  name: b.name || null, phone: b.phone || null, note: b.note ? String(b.note).slice(0, 200) : null, adult_confirmed: b.adult === true,
})
const bkFrom = (r) => ({
  id: r.id, token: r.token, gn: r.game_name, date: r.booking_date, h: r.start_hour, hrs: r.hours, pl: r.players,
  total: Number(r.total), subtotal: Number(r.subtotal), discount: Number(r.discount), coupon: r.coupon, method: r.method,
  paymentStatus: r.payment_status, st: r.status === 'cancelled' ? 'cancelled' : 'confirmed', txn: r.txn_ref || '', shotPath: r.screenshot_path || '',
  name: r.name, phone: r.phone, note: r.note || '', venue: 'Heritage Gaming Cafe', adult: r.adult_confirmed,
  createdAt: Date.parse(r.created_at) || 0, ts: Date.parse(r.created_at) || 0, cancelledAt: r.cancelled_at ? Date.parse(r.cancelled_at) : undefined,
})
const tkRow = (t, uid) => ({
  id: t.id, user_id: uid, category: t.cat, booking_id: t.bk || null, related_ticket_id: t.tk || null,
  subject: String(t.subj).slice(0, 200), message: String(t.msg).slice(0, 700), name: t.name || null, phone: t.phone || null,
})
const tkFrom = (r) => ({
  id: r.id, cat: r.category, bk: r.booking_id, tk: r.related_ticket_id, subj: r.subject, msg: r.message, name: r.name, phone: r.phone,
  status: r.status, reply: r.admin_reply || '', repliedAt: r.replied_at ? Date.parse(r.replied_at) : 0, created: Date.parse(r.created_at) || 0,
})

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [google, setGoogle] = useState(null)
  const [bookings, setBookings] = useState([])
  const [tickets, setTickets] = useState([])
  const [read, setRead] = useState([])
  const [nbase, setNbase] = useState(Date.now())
  const [slots, setSlots] = useState([]) // busy slots of everybody (no personal data)
  const [banned, setBanned] = useState(null) // { reason, ref, at, phone }
  const [maintenance, setMaintenance] = useState(null) // { on, title, message, eta }
  const [pendingLogin, setPendingLogin] = useState(false)
  const [checking, setChecking] = useState(false)

  const live = useRef({})
  live.current = { name, phone, bookings, tickets, read }
  const busy = useRef(false)
  const cloud = () => configured && !!getSession()

  // ---------- small loaders ----------
  const loadSettings = useCallback(async () => {
    if (!configured) return
    try {
      const r = await select('app_settings', 'key=eq.maintenance&select=value')
      if (r && r[0]) setMaintenance(r[0].value || null)
    } catch (e) {}
  }, [])

  const loadSlots = useCallback(async () => {
    if (!cloud()) return
    try {
      const r = await rpc('get_booked_slots', {})
      setSlots((r || []).map((x) => ({ id: 'slot-' + x.game_name + x.booking_date + x.start_hour, st: 'confirmed', gn: x.game_name, date: x.booking_date, h: x.start_hour, hrs: x.hours })))
    } catch (e) {}
  }, [])

  const loadBan = useCallback(async () => {
    if (!cloud()) return
    try {
      const r = await rpc('my_ban_status', {})
      setBanned(r && r.banned ? r : null)
    } catch (e) {}
  }, [])

  const loadCatalog = useCallback(async () => {
    if (!configured) return
    try {
      const g = await select('games', 'select=name,category,platform,genre,players,price_per_hour,active,image_path')
      ;(g || []).forEach((x) => {
        let it = GAMES.find((k) => k.n === x.name)
        if (!it) {
          // a game added from the admin app
          if (x.active === false) return
          it = { n: x.name, c: x.category || 'Console', p: x.platform || '', g: x.genre || 'Games', pl: x.players || '1-4', col: '#0a4fd6,#29b6f6', ab: String(x.name).slice(0, 2).toUpperCase() }
          GAMES.push(it)
          DET[x.name] = { d: '', f: [], age: '3+', pr: Number(x.price_per_hour) }
        }
        if (DET[x.name]) DET[x.name].pr = Number(x.price_per_hour)
        it.imgUrl = x.image_path ? storageUrl('game-images', x.image_path) : undefined
      })
      const c = await select('coupons', 'select=code,active')
      const off = {}
      ;(c || []).forEach((x) => { if (x.active === false) off[x.code] = true })
      COUPONS.splice(0, COUPONS.length, ...COUPON_ALL.filter((k) => !off[k.c]))
    } catch (e) {}
  }, [])

  // ---------- full sync with the database ----------
  const sync = useCallback(async () => {
    if (!cloud() || busy.current) return
    busy.current = true
    setChecking(true)
    try {
      const uid = userId()
      // profile
      const pr = await select('profiles', 'id=eq.' + uid + '&select=name,phone')
      const p = pr && pr[0]
      let nn = live.current.name, pp = live.current.phone
      if (p && p.name && p.phone) { nn = p.name; pp = p.phone; setName(nn); setPhone(pp); put(K.name, nn); put(K.phone, pp) }
      else if (validName(nn) && validPhone(pp)) {
        const g = googleUser() || {}
        try { await upsert('profiles', { id: uid, name: nn, phone: pp, email: g.email || null, avatar_url: g.picture || null }, 'id') } catch (e) {}
      }
      await loadBan()

      // bookings: server is the truth; push what only exists on this device
      const rb = await select('bookings', 'user_id=eq.' + uid + '&order=created_at.desc&limit=300')
      const remote = (rb || []).map(bkFrom)
      const ids = new Set(remote.map((b) => b.id))
      const keep = []
      for (const b of live.current.bookings) {
        if (ids.has(b.id)) continue
        if (isPast(b)) { keep.push(b); continue }
        try { await insert('bookings', bkRow(b, uid)); remote.push(b) } catch (e) {
          const why = reasonOf(e)
          if (!(why && DROP.indexOf(why) >= 0)) keep.push(b)
        }
      }
      const bk = remote.concat(keep).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      setBookings(bk); put(K.bk, bk)

      // tickets
      const rt = await select('tickets', 'user_id=eq.' + uid + '&order=created_at.desc&limit=200')
      const rtk = (rt || []).map(tkFrom)
      const tids = new Set(rtk.map((t) => t.id))
      const tkeep = []
      for (const t of live.current.tickets) {
        if (tids.has(t.id)) continue
        try { await insert('tickets', tkRow(t, uid)); rtk.push(t) } catch (e) { if (!reasonOf(e)) tkeep.push(t) }
      }
      const tk = rtk.concat(tkeep).sort((a, b) => (b.created || 0) - (a.created || 0))
      setTickets(tk); put(K.tk, tk)

      // notification read-state
      const rr = await select('notification_reads', 'select=notif_id&limit=1000')
      const server = (rr || []).map((x) => x.notif_id)
      const merged = Array.from(new Set(server.concat(live.current.read)))
      setRead(merged); put(K.nread, merged)
      const missing = merged.filter((i) => server.indexOf(i) < 0)
      if (missing.length) { try { await upsert('notification_reads', missing.map((i) => ({ user_id: uid, notif_id: i })), 'user_id,notif_id', true) } catch (e) {} }

      await loadSlots()
      return { hasProfile: !!(p && p.name && p.phone) }
    } catch (e) {
      return null
    } finally {
      busy.current = false
      setChecking(false)
    }
  }, [])

  // ---------- start ----------
  useEffect(() => {
    (async () => {
      try {
        const r = await AsyncStorage.multiGet(Object.values(K))
        const m = Object.fromEntries(r)
        setName(m[K.name] || '')
        setPhone(m[K.phone] || '')
        setGoogle(parse(m[K.google], null))
        setBookings(parse(m[K.bk], []))
        setTickets(parse(m[K.tk], []))
        setRead(parse(m[K.nread], []))
        let b = parseInt(m[K.nbase] || '0', 10)
        if (!b) { b = Date.now(); put(K.nbase, String(b)) }
        setNbase(b)
      } catch (e) {}

      if (configured) {
        const boot = await bootSession()
        if (boot.session) {
          const g = googleUser()
          if (g) { setGoogle(g); put(K.google, g) }
        }
        // do not keep the visitor waiting more than a few seconds
        await Promise.race([
          (async () => {
            await Promise.all([loadSettings(), loadCatalog()])
            if (getSession()) {
              const res = await sync()
              if (boot.justSignedIn && !(res && res.hasProfile)) setPendingLogin(true)
            }
          })(),
          new Promise((res) => setTimeout(res, 4500)),
        ])
      }
      setReady(true)
    })()
  }, [])

  // keep maintenance / ban status fresh: every minute and when the app comes back to the front
  useEffect(() => {
    if (!configured) return
    const tick = () => { loadSettings(); if (getSession()) { loadBan(); loadSlots() } }
    const id = setInterval(tick, 60000)
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { tick(); sync() } })
    return () => { clearInterval(id); sub && sub.remove && sub.remove() }
  }, [])

  const loggedIn = validName(name) && validPhone(phone)

  // g = Google account { name, email, picture } (optional). adult === true when the 18+ box was ticked.
  const login = useCallback(async (n, p, g, adult) => {
    const nn = n.trim().replace(/\s+/g, ' ')
    setName(nn); setPhone(p)
    put(K.name, nn); put(K.phone, p)
    if (g) { setGoogle(g); put(K.google, g) }
    if (adult === true) put(K.consent, { at: new Date().toISOString(), policy: POLICY_VERSION, adult18: true })
    if (cloud()) {
      const gg = g || googleUser() || {}
      const row = { id: userId(), name: nn, phone: p, email: gg.email || null, avatar_url: gg.picture || null }
      if (adult === true) { row.adult18_at = new Date().toISOString(); row.consent_at = row.adult18_at; row.policy_version = POLICY_VERSION }
      try { await upsert('profiles', row, 'id') } catch (e) {}
      sync()
    }
  }, [sync])

  const updateProfile = login

  const logout = useCallback(() => {
    setName(''); setPhone(''); setGoogle(null)
    AsyncStorage.multiRemove([K.name, K.phone, K.google]).catch(() => {})
    if (configured) {
      setBookings([]); setTickets([]); setRead([]); setBanned(null)
      AsyncStorage.multiRemove([K.bk, K.tk, K.nread]).catch(() => {})
      signOut()
    }
  }, [])

  const eraseAll = useCallback(async () => {
    if (cloud()) {
      const uid = userId()
      for (const b of live.current.bookings) { if (b.shotPath) await removeProof(b.shotPath) }
      try { await rpc('delete_my_account', {}) } catch (e) { Alert.alert('Could not delete', 'Please check your internet connection and try again.'); return }
      await signOut()
    }
    setName(''); setPhone(''); setGoogle(null); setBookings([]); setTickets([]); setRead([]); setBanned(null)
    try {
      const keys = await AsyncStorage.getAllKeys()
      await AsyncStorage.multiRemove(keys.filter((k) => k.indexOf('hg_') === 0))
    } catch (e) {}
    const b = Date.now(); setNbase(b); put(K.nbase, String(b))
  }, [])

  const addBookingLocal = (rec) => setBookings((cur) => { const n = [rec, ...cur.filter((x) => x.id !== rec.id)]; put(K.bk, n); return n })
  const addBooking = useCallback((rec) => addBookingLocal(rec), [])

  // Save a new booking. Returns { ok } or { ok:false, reason } (reason = SLOT_TAKEN, BANNED, MAINTENANCE ...)
  const saveBooking = useCallback(async (rec) => {
    if (!cloud()) { addBookingLocal(rec); return { ok: true } }
    const uid = userId()
    const r = { ...rec, adult: true }
    try {
      if (r.shot) { try { r.shotPath = await uploadProof(uid + '/' + r.id + '.jpg', r.shot) } catch (e) {} }
      await insert('bookings', bkRow(r, uid))
      addBookingLocal(r)
      loadSlots()
      return { ok: true }
    } catch (e) {
      const reason = reasonOf(e)
      if (reason) {
        if (reason === 'BANNED') loadBan()
        if (reason === 'MAINTENANCE') loadSettings()
        if (reason === 'SLOT_TAKEN') loadSlots()
        return { ok: false, reason }
      }
      addBookingLocal(r) // no internet: keep it on the device, it is sent at the next sync
      return { ok: true, offline: true }
    }
  }, [])

  const cancelBooking = useCallback(async (id) => {
    const prev = live.current.bookings
    setBookings((cur) => {
      const n = cur.map((b) => (b.id === id ? { ...b, st: 'cancelled', cancelledAt: Date.now() } : b))
      put(K.bk, n); return n
    })
    if (!cloud()) return
    try { await rpc('cancel_booking', { p_id: id }); loadSlots() } catch (e) {
      setBookings(prev); put(K.bk, prev)
      Alert.alert('Could not cancel', 'Please check your internet connection and try again.')
    }
  }, [])

  const addTicket = useCallback(async (t) => {
    setTickets((cur) => { const n = [t, ...cur]; put(K.tk, n); return n })
    if (!cloud()) return
    try { await insert('tickets', tkRow(t, userId())) } catch (e) {
      const why = reasonOf(e)
      if (why) {
        setTickets((cur) => { const n = cur.filter((x) => x.id !== t.id); put(K.tk, n); return n })
        Alert.alert('Ticket not sent', why === 'TICKET_LIMIT' ? 'You already have many open tickets. Please wait for our reply.' : 'Please try again.')
      }
    }
  }, [])

  const markRead = useCallback((ids) => {
    setRead((cur) => { const n = Array.from(new Set([...cur, ...ids])); put(K.nread, n); return n })
    if (cloud()) upsert('notification_reads', ids.map((i) => ({ user_id: userId(), notif_id: i })), 'user_id,notif_id', true).catch(() => {})
  }, [])

  const refresh = useCallback(async () => { await Promise.all([loadSettings(), sync()]) }, [sync])

  const value = useMemo(
    () => ({
      ready, name, phone, google, loggedIn, bookings, tickets, read, nbase, slots, banned, maintenance, pendingLogin, checking, cloud: configured,
      login, updateProfile, logout, eraseAll, addBooking, saveBooking, cancelBooking, addTicket, markRead, refresh, setPendingLogin,
    }),
    [ready, name, phone, google, loggedIn, bookings, tickets, read, nbase, slots, banned, maintenance, pendingLogin, checking, login, updateProfile, logout, eraseAll, addBooking, saveBooking, cancelBooking, addTicket, markRead, refresh]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// App state: profile (login), bookings, support tickets, notification read-state. Saved on the phone with AsyncStorage.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { POLICY_VERSION, validName, validPhone } from './data'

const K = {
  name: 'hg_name', phone: 'hg_phone', bk: 'hg_bookings', consent: 'hg_consent',
  nread: 'hg_nread', nbase: 'hg_nbase', tk: 'hg_tickets', google: 'hg_google',
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const parse = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v } catch (e) { return d } }
const put = (k, v) => AsyncStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)).catch(() => {})

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [google, setGoogle] = useState(null)
  const [bookings, setBookings] = useState([])
  const [tickets, setTickets] = useState([])
  const [read, setRead] = useState([])
  const [nbase, setNbase] = useState(Date.now())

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
      setReady(true)
    })()
  }, [])

  const loggedIn = validName(name) && validPhone(phone)

  // g = Google account { name, email, picture } (optional). If not passed, the saved Google account is kept.
  const login = useCallback((n, p, g, adult) => {
    const nn = n.trim().replace(/\s+/g, ' ')
    setName(nn); setPhone(p)
    put(K.name, nn); put(K.phone, p)
    if (g) { setGoogle(g); put(K.google, g) }
    if (adult === true) put(K.consent, { at: new Date().toISOString(), policy: POLICY_VERSION, adult18: true })
  }, [])

  const updateProfile = login

  const logout = useCallback(() => {
    setName(''); setPhone(''); setGoogle(null)
    AsyncStorage.multiRemove([K.name, K.phone, K.google]).catch(() => {})
  }, [])

  const eraseAll = useCallback(async () => {
    setName(''); setPhone(''); setGoogle(null); setBookings([]); setTickets([]); setRead([])
    try {
      const keys = await AsyncStorage.getAllKeys()
      await AsyncStorage.multiRemove(keys.filter((k) => k.indexOf('hg_') === 0))
    } catch (e) {}
    const b = Date.now(); setNbase(b); put(K.nbase, String(b))
  }, [])

  const addBooking = useCallback((rec) => {
    setBookings((cur) => { const n = [rec, ...cur]; put(K.bk, n); return n })
  }, [])

  const cancelBooking = useCallback((id) => {
    setBookings((cur) => {
      const n = cur.map((b) => (b.id === id ? { ...b, st: 'cancelled', cancelledAt: Date.now() } : b))
      put(K.bk, n); return n
    })
  }, [])

  const addTicket = useCallback((t) => {
    setTickets((cur) => { const n = [t, ...cur]; put(K.tk, n); return n })
  }, [])

  const markRead = useCallback((ids) => {
    setRead((cur) => { const n = Array.from(new Set([...cur, ...ids])); put(K.nread, n); return n })
  }, [])

  const value = useMemo(
    () => ({ ready, name, phone, google, loggedIn, bookings, tickets, read, nbase, login, updateProfile, logout, eraseAll, addBooking, cancelBooking, addTicket, markRead }),
    [ready, name, phone, google, loggedIn, bookings, tickets, read, nbase, login, updateProfile, logout, eraseAll, addBooking, cancelBooking, addTicket, markRead]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Supabase connection (plain REST, no extra library). Keys come from Vercel environment variables:
//   SUPABASE_URL        e.g. https://abcd1234.supabase.co      (EXPO_PUBLIC_SUPABASE_URL also works)
//   SUPABASE_ANON_KEY   the public "anon" key (NEVER the service_role key)   (EXPO_PUBLIC_SUPABASE_ANON_KEY also works)
// Expo only injects variables that start with EXPO_PUBLIC_ into the web bundle, so gen-env.js
// copies SUPABASE_URL / SUPABASE_ANON_KEY into env.generated.js before the build.
// On Vercel: Project > Settings > Environment Variables, then redeploy.
// If the keys are missing the app keeps working in local-only demo mode.
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import ENV from './env.generated'

// NOTE: process.env.EXPO_PUBLIC_* must be written out in full (no destructuring) so Expo can inline it.
const URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || ENV.url || '').trim().replace(/\/+$/, '')
const KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ENV.key || '').trim()
export const configured = !!URL && !!KEY

const SKEY = 'hg_session'
const NATIVE_REDIRECT = 'gamingcafe.tgrdigitalagency.online://auth'
let session = null // { access_token, refresh_token, expires_at, user }

// ---------- low level ----------
async function raw(path, { method = 'GET', body, headers = {}, token, timeout = 12000 } = {}) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const tm = ctl ? setTimeout(() => ctl.abort(), timeout) : null
  try {
    const res = await fetch(URL + path, {
      method,
      signal: ctl ? ctl.signal : undefined,
      headers: { apikey: KEY, ...(token || KEY.indexOf('eyJ') === 0 ? { Authorization: 'Bearer ' + (token || KEY) } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const txt = await res.text()
    let data = null
    try { data = txt ? JSON.parse(txt) : null } catch (e) { data = txt }
    if (!res.ok) {
      const err = new Error((data && (data.message || data.msg || data.error_description || data.error)) || 'Request failed')
      err.status = res.status
      err.code = data && data.code
      throw err
    }
    return data
  } finally {
    if (tm) clearTimeout(tm)
  }
}

const save = async (s) => {
  session = s
  try { if (s) await AsyncStorage.setItem(SKEY, JSON.stringify(s)); else await AsyncStorage.removeItem(SKEY) } catch (e) {}
}

async function adopt(d) {
  const exp = d.expires_at || Math.floor(Date.now() / 1000) + (+d.expires_in || 3600)
  let user = d.user || (session && session.user) || null
  if (!d.user) user = await raw('/auth/v1/user', { token: d.access_token })
  const s = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: exp, user }
  await save(s)
  return s
}

async function refresh() {
  if (!session || !session.refresh_token) return null
  try {
    const d = await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token } })
    return await adopt(d)
  } catch (e) {
    if (e.status >= 400 && e.status < 500) await save(null) // refresh token no longer valid
    return null
  }
}

async function token() {
  if (!session) return null
  if (session.expires_at - 60 < Date.now() / 1000) await refresh()
  return session ? session.access_token : null
}

export async function api(path, opts = {}) {
  const t = await token()
  try {
    return await raw(path, { ...opts, token: t })
  } catch (e) {
    if (e.status === 401 && session) {
      const s = await refresh()
      if (s) return raw(path, { ...opts, token: s.access_token })
    }
    throw e
  }
}

// ---------- table helpers ----------
export const select = (table, query) => api('/rest/v1/' + table + (query ? '?' + query : ''))
export const insert = (table, rows) => api('/rest/v1/' + table, { method: 'POST', body: rows, headers: { Prefer: 'return=minimal' } })
export const upsert = (table, rows, conflict, ignore) =>
  api('/rest/v1/' + table + '?on_conflict=' + conflict, { method: 'POST', body: rows, headers: { Prefer: (ignore ? 'resolution=ignore-duplicates' : 'resolution=merge-duplicates') + ',return=minimal' } })
export const rpc = (fn, args) => api('/rest/v1/rpc/' + fn, { method: 'POST', body: args || {} })

// error text raised by our database triggers (e.g. SLOT_TAKEN) -> short code
export const reasonOf = (e) => (e && e.code === 'P0001' && /^[A-Z_]+$/.test(e.message || '') ? e.message : null)

const REASONS = {
  SLOT_TAKEN: 'That slot was just booked by someone else. Please pick another time.',
  MAINTENANCE: 'The website is under maintenance right now. Please try again later.',
  BANNED: 'Bookings are not available for this account.',
  GAME_UNAVAILABLE: 'This game is not available right now.',
  BAD_AMOUNT: 'The price has changed. Please start the booking again.',
  BAD_COUPON: 'This coupon is not valid any more. Please remove it and try again.',
  PAST_DATE: 'This date is not available for booking.',
  OUTSIDE_HOURS: 'This time is outside our opening hours.',
  LIMIT_REACHED: 'You already have 6 upcoming bookings. Please finish or cancel one first.',
  TICKET_LIMIT: 'You already have many open tickets. Please wait for our reply.',
}
export const reasonText = (r) => REASONS[r] || 'Something went wrong. Please try again.'

// ---------- session / Google login ----------
export const getSession = () => session
export const userId = () => (session && session.user && session.user.id) || null

export function googleUser() {
  const u = session && session.user
  if (!u) return null
  const m = u.user_metadata || {}
  return { name: m.full_name || m.name || '', email: u.email || m.email || '', picture: m.avatar_url || m.picture || '' }
}

// Call once at start. Handles the return from Google on the web (tokens come back in the URL hash).
export async function bootSession() {
  if (!configured) return { session: null, justSignedIn: false }
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && /access_token=/.test(window.location.hash || '')) {
      const p = new URLSearchParams(window.location.hash.replace(/^#/, ''))
      try { await adopt({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in') }) } catch (e) {}
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search) } catch (e) {}
      return { session, justSignedIn: !!session }
    }
    const stored = await AsyncStorage.getItem(SKEY)
    if (stored) {
      session = JSON.parse(stored)
      if (session.expires_at - 60 < Date.now() / 1000) await refresh()
    }
  } catch (e) {}
  return { session, justSignedIn: false }
}

export function googleUrl(redirect) {
  return URL + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(redirect)
}

export async function signInGoogleNative(returnUrl) {
  const p = new URLSearchParams(String(returnUrl).split('#')[1] || '')
  if (!p.get('access_token')) throw new Error('No session returned')
  await adopt({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in') })
  return googleUser()
}
export { NATIVE_REDIRECT }

export async function signOut() {
  const t = session && session.access_token
  await save(null)
  if (t && configured) { try { await raw('/auth/v1/logout', { method: 'POST', token: t, timeout: 5000 }) } catch (e) {} }
}

// public picture (game images uploaded from the admin app)
export const storageUrl = (bucket, path) => URL + '/storage/v1/object/public/' + bucket + '/' + path

// ---------- payment screenshot (private storage bucket) ----------
export async function uploadProof(path, uri) {
  const blob = await (await fetch(uri)).blob()
  const type = blob.type && /^image\/(jpeg|png|webp)$/.test(blob.type) ? blob.type : 'image/jpeg'
  const t = await token()
  const res = await fetch(URL + '/storage/v1/object/payment-proofs/' + path, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': type, 'x-upsert': 'true' },
    body: blob,
  })
  if (!res.ok) throw new Error('upload failed')
  return path
}
export async function removeProof(path) {
  const t = await token()
  try { await fetch(URL + '/storage/v1/object/payment-proofs/' + path, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }) } catch (e) {}
}

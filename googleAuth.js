// Google sign-in through Supabase Auth.
//  - Web: redirects to Google and comes back to the same site (handled in supabase.js bootSession).
//  - Android / iOS build: opens the browser with expo-web-browser (redirect heritagegaming://auth must be allowed in Supabase).
//  - If Supabase keys are not set: demo login so the app still runs locally.
// Return format: { name, email, picture }
import { Platform } from 'react-native'
import { NATIVE_REDIRECT, configured, googleUrl, signInGoogleNative } from './supabase'

export async function signInWithGoogle() {
  if (!configured) {
    await new Promise((r) => setTimeout(r, 900))
    return { name: 'Demo Gamer', email: 'demo.gamer@gmail.com', picture: '' }
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.assign(googleUrl(window.location.origin))
    return new Promise(() => {}) // page leaves to Google, nothing to return
  }
  let WB
  try { WB = require('expo-web-browser') } catch (e) { throw new Error('expo-web-browser missing') }
  const res = await WB.openAuthSessionAsync(googleUrl(NATIVE_REDIRECT), NATIVE_REDIRECT)
  if (res.type !== 'success' || !res.url) throw new Error('cancelled')
  return signInGoogleNative(res.url)
}

// Google sign-in.  ABHI: demo (fake) login.  BAAD ME: sirf signInWithGoogle() ke andar real Google login lagana.
//
// Real banate waqt (Expo):  npx expo install expo-auth-session expo-web-browser
// Phir yahan Google ka token lekar user info return kar dena. Baaki app ko kuch change nahi karna padega.
//
// Return format:  { name, email, picture }
export async function signInWithGoogle() {
  // ---- DEMO START (real login lagate waqt ye hata dena) ----
  await new Promise((r) => setTimeout(r, 900))
  return { name: 'Demo Gamer', email: 'demo.gamer@gmail.com', picture: '' }
  // ---- DEMO END ----
}

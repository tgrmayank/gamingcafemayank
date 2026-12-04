// Google "G" logo - uses the image file google-logo.png (same folder)
import React from 'react'
import { Image } from 'react-native'

export default function GoogleIcon({ size = 20 }) {
  return <Image source={require('./google-logo.png')} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel="Google" />
}

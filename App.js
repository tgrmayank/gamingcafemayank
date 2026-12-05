import React, { useEffect } from 'react'
import { Image, Platform, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'

import { C, IMG } from './theme'
import { AppProvider, useApp } from './store'
import { Home, Games, GameDetail, Offers, OfferDetail, Notifications } from './Screens'
import { Bookings, TicketScreen, RaiseTicket, MyTickets, Profile, Login, EditProfile, Legal } from './Account'
import { BookFlow } from './Booking'
import { CookieBanner, CookiePolicy, loadConsent } from './Cookie'
import { NotFound } from './NotFound'
import { FloatingHelp } from './Floating'
import { StatusGate } from './Status'

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

const ICONS = {
  Home: ['home', 'home-outline'],
  Games: ['game-controller', 'game-controller-outline'],
  Bookings: ['calendar', 'calendar-outline'],
  Offers: ['gift', 'gift-outline'],
  Profile: ['person', 'person-outline'],
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: C.p,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.line },
        tabBarIcon: ({ focused, color, size }) => {
          const pair = ICONS[route.name] || ICONS.Home
          return <Ionicons name={focused ? pair[0] : pair[1]} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Games" component={Games} />
      <Tab.Screen name="Bookings" component={Bookings} />
      <Tab.Screen name="Offers" component={Offers} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  )
}

// Web URLs (and the custom 404 via the "*" route)
const linking = {
  prefixes: [],
  config: {
    screens: {
      Tabs: {
        screens: { Home: '', Games: 'games', Bookings: 'bookings', Offers: 'offers', Profile: 'profile' },
      },
      Notifications: 'notifications',
      Legal: 'legal/:k',
      CookiePolicy: 'cookie-policy',
      NotFound: '*',
    },
  },
}

const navRef = React.createRef()

function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
      <Image source={IMG.logo} style={{ width: 150, height: 84 }} resizeMode="contain" />
    </View>
  )
}

function Shell() {
  const app = useApp()
  const blocked = !!(app.maintenance && app.maintenance.on) || !!app.banned

  // after coming back from Google sign-in on the web, open the "add your mobile number" step automatically
  useEffect(() => {
    if (!app.ready || !app.pendingLogin) return
    app.setPendingLogin(false)
    const id = setTimeout(() => { if (navRef.current && navRef.current.isReady && navRef.current.isReady()) navRef.current.navigate('Login') }, 400)
    return () => clearTimeout(id)
  }, [app.ready, app.pendingLogin])

  if (!app.ready) return <Splash />
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <NavigationContainer ref={navRef} linking={Platform.OS === 'web' ? linking : undefined}>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="GameDetail" component={GameDetail} />
          <Stack.Screen name="Book" component={BookFlow} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Ticket" component={TicketScreen} />
          <Stack.Screen name="RaiseTicket" component={RaiseTicket} />
          <Stack.Screen name="MyTickets" component={MyTickets} />
          <Stack.Screen name="OfferDetail" component={OfferDetail} />
          <Stack.Screen name="Notifications" component={Notifications} />
          <Stack.Screen name="Legal" component={Legal} />
          <Stack.Screen name="Login" component={Login} options={{ presentation: 'modal' }} />
          <Stack.Screen name="EditProfile" component={EditProfile} />
          <Stack.Screen
            name="CookiePolicy"
            component={CookiePolicy}
            options={{ headerShown: true, title: 'Cookie Policy', headerTintColor: C.ink, headerStyle: { backgroundColor: '#fff' }, headerTitleStyle: { fontWeight: '800' } }}
          />
          <Stack.Screen name="NotFound" component={NotFound} />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusGate />
      <FloatingHelp navRef={navRef} hidden={blocked} />
      <CookieBanner onPolicy={() => navRef.current && navRef.current.navigate('CookiePolicy')} />
    </View>
  )
}

export default function App() {
  useEffect(() => {
    loadConsent()
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // mobile browsers: 100% height can hide the bottom tab bar behind the browser toolbar
      const st = document.createElement('style')
      st.textContent = 'html,body{height:100%;margin:0;background:#eef6ff}#root{height:100vh;height:100dvh;display:flex}'
      document.head.appendChild(st)
      return () => st.remove()
    }
  }, [])

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  )
}

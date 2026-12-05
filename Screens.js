// Home, Games (search/filter), Game detail, Offers, Offer detail, Notifications
import React, { useMemo, useState } from 'react'
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { C, GAMES as HOME_TILES, GIMG, IMG, shadow } from './theme'
import { AgeNote, Btn, Card, Chip, Empty, GameTile, Header, Screen } from './ui'
import { useApp } from './store'
import { DET, GAMES, GCATS, OFFERS, OFFER_ICON, agoText, buildNotifs, gbyname, gmax, gmin, rate, rs } from './data'

const Title = ({ children }) => <Text style={s.title}>{children}</Text>

function SectionHead({ title, action, onPress }) {
  return (
    <View style={s.secHead}>
      <Text style={s.secTitle}>{title}</Text>
      {action ? <Text style={s.secLink} onPress={onPress}>{action}</Text> : null}
    </View>
  )
}

// ---------------- Home ----------------
export function Home({ navigation }) {
  const app = useApp()
  const go = (name, params) => navigation.navigate(name, params)
  const { width } = useWindowDimensions()
  const small = Math.min(width, 480) < 380
  const h1Size = small ? { fontSize: 19, lineHeight: 23 } : null
  const imgSize = small ? 112 : 132
  const unread = buildNotifs(app.bookings, app.nbase).filter((n) => app.read.indexOf(n.id) < 0).length
  const quick = [
    ['PS5 / PS4', IMG.ps5, 'Games'],
    ['Console Games', IMG.console, 'Games'],
    ['Bookings', IMG.bookings, 'Bookings'],
    ['Offers', IMG.offers, 'Offers'],
  ]
  const openTile = (name) => {
    const gi = GAMES.findIndex((g) => g.n === name)
    if (gi >= 0) go('Book', { gi })
    else go('Games')
  }
  return (
    <Screen>
      <View style={s.bar}>
        <Image source={IMG.logo} style={s.barLogo} resizeMode="contain" />
        <Text style={s.barTxt}>GAMING CAFE</Text>
        <Pressable style={s.bell} onPress={() => go('Notifications')} accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={20} color="#fff" />
          {unread > 0 ? <View style={s.dot} /> : null}
        </Pressable>
      </View>

      <View style={s.hero}>
        <View style={s.heroTxt}>
          <Text style={s.tag}>Welcome to Heritage</Text>
          <Text style={s.on}>Game On!</Text>
          <Text style={[s.h1, h1Size]}>THE ULTIMATE</Text>
          <Text style={[s.h1, h1Size, { color: C.cyan }]}>GAMING ZONE</Text>
          <Text style={s.sub}>Games • Fun • Friends</Text>
          <Pressable style={s.cta} onPress={() => go('Book')}>
            <Text style={s.ctaT}>Book Your Slot →</Text>
          </Pressable>
        </View>
        <Image source={IMG.ps5} style={[s.heroImg, { width: imgSize, height: imgSize }]} resizeMode="contain" />
      </View>

      <View style={s.quick}>
        {quick.map(([label, img, to]) => (
          <Pressable key={label} style={s.q} onPress={() => go(to)}>
            <Image source={img} style={s.qImg} resizeMode="contain" />
            <Text style={s.qT}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHead title="Our Games & Tables" action="View All →" onPress={() => go('Games')} />
      <View style={s.grid}>
        {HOME_TILES.slice(2).map((g) => (
          <Pressable key={g.name} style={s.game} onPress={() => openTile(g.name)}>
            <Image source={g.img} style={s.gImg} resizeMode="contain" />
            <View style={{ flex: 1 }}>
              <Text style={s.gName}>{g.name}</Text>
              <Text style={s.gSub}>{g.sub}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => go('Offers')} style={{ marginTop: 16 }}>
        <Image source={IMG.banner} style={s.banner} resizeMode="cover" />
      </Pressable>

      <SectionHead title="Latest Updates" action="View All →" onPress={() => go('Notifications')} />
      <Pressable style={s.upd} onPress={() => go('Notifications')}>
        <Image source={IMG.update} style={s.updImg} resizeMode="cover" />
        <Text style={s.updT}>New Gaming Event: Win Rewards & Enjoy More!</Text>
        <Ionicons name="chevron-forward" size={18} color={C.muted} />
      </Pressable>

      <View style={s.foot}>
        <Text style={s.footLink} onPress={() => go('CookiePolicy')}>Cookie Policy</Text>
        <Text style={s.footLink} onPress={() => go('Legal', { k: 'terms' })}>Terms</Text>
        <Text style={s.footLink} onPress={() => go('Legal', { k: 'privacy' })}>Privacy</Text>
        <Text style={s.footTxt}>© {new Date().getFullYear()} Heritage Gaming Cafe</Text>
      </View>
    </Screen>
  )
}

// ---------------- Games ----------------
const SORTS = [['pop', 'Popular'], ['az', 'A\u2013Z'], ['lo', 'Price: Low to High'], ['hi', 'Price: High to Low']]
const PLATS = ['PS5', 'PS4']
const GENRES = Array.from(new Set(GAMES.map((g) => g.g)))
const GROUPS = [[1, '1 player'], [2, '2 players'], [3, '3 players'], [4, '4 players'], [5, '5+ players']]
const BUDGETS = [50, 100, 150, 200]

export function Games({ navigation }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [F, setF] = useState({ plat: [], genre: [], grp: 0, budget: 0, sort: 'pop' })
  const [open, setOpen] = useState(false)

  const filtered = (skipCat) => {
    const qq = q.trim().toLowerCase()
    const L = GAMES.filter((x) => {
      if (!skipCat && cat !== 'All' && x.c !== cat) return false
      if (qq && (x.n + ' ' + x.g + ' ' + (x.p || '') + ' ' + x.c + ' ' + (x.tag || '')).toLowerCase().indexOf(qq) < 0) return false
      if (F.plat.length && !F.plat.some((p) => x.p && x.p.indexOf(p) > -1)) return false
      if (F.genre.length && F.genre.indexOf(x.g) < 0) return false
      if (F.grp) { if (F.grp >= 5) { if (gmax(x) < 5) return false } else if (F.grp < gmin(x) || F.grp > gmax(x)) return false }
      if (F.budget && rate(x) > F.budget) return false
      return true
    })
    if (F.sort === 'az') L.sort((a, b) => (a.n < b.n ? -1 : 1))
    if (F.sort === 'lo') L.sort((a, b) => rate(a) - rate(b))
    if (F.sort === 'hi') L.sort((a, b) => rate(b) - rate(a))
    return L
  }
  const base = filtered(true)
  const list = filtered(false)
  const fc = F.plat.length + F.genre.length + (F.grp ? 1 : 0) + (F.budget ? 1 : 0)
  const toggle = (k, v) => setF((f) => ({ ...f, [k]: f[k].indexOf(v) > -1 ? f[k].filter((x) => x !== v) : [...f[k], v] }))
  const reset = () => setF({ plat: [], genre: [], grp: 0, budget: 0, sort: F.sort })
  const sortLabel = SORTS.find((x) => x[0] === F.sort)[1]
  const cycleSort = () => setF((f) => ({ ...f, sort: SORTS[(SORTS.findIndex((x) => x[0] === f.sort) + 1) % SORTS.length][0] }))

  return (
    <Screen>
      <Title>Games & Tables</Title>
      <View style={s.search}>
        <Ionicons name="search" size={18} color={C.muted} />
        <TextInput style={s.searchIn} value={q} onChangeText={setQ} placeholder="Search games, genres, consoles" placeholderTextColor="#98a6c4" />
        {q ? <Pressable onPress={() => setQ('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={C.muted} /></Pressable> : null}
        <Pressable style={s.filtBtn} onPress={() => setOpen(true)}>
          <Ionicons name="options-outline" size={18} color={C.p} />
          {fc > 0 ? <View style={s.filtN}><Text style={s.filtNT}>{fc}</Text></View> : null}
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
        {GCATS.map((c) => {
          const n = c === 'All' ? base.length : base.filter((x) => x.c === c).length
          return <Chip key={c} on={cat === c} onPress={() => setCat(c)}>{c} · {n}</Chip>
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={s.count}><Text style={{ fontWeight: '900', color: C.ink }}>{list.length}</Text> game{list.length === 1 ? '' : 's'}{q.trim() ? ' for “' + q.trim() + '”' : ''}</Text>
        <Pressable onPress={cycleSort} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="swap-vertical" size={16} color={C.p} />
          <Text style={s.secLink}>{sortLabel}</Text>
        </Pressable>
      </View>
      {fc > 0 ? <Text style={[s.secLink, { marginBottom: 10 }]} onPress={reset}>Clear filters ({fc})</Text> : null}

      {list.length ? (
        list.map((x) => {
          const gi = GAMES.indexOf(x)
          const e = DET[x.n] || { pr: 100, age: 'All ages' }
          return (
            <Pressable key={x.n} style={s.gx} onPress={() => navigation.navigate('GameDetail', { gi })}>
              <GameTile g={x} size={74} />
              <View style={{ flex: 1 }}>
                <Text style={s.gxK}>{(x.p || x.c).toUpperCase()} · {x.g}</Text>
                <Text style={s.gxN}>{x.n}</Text>
                <Text style={s.gxM}>{String(x.pl).replace('-', '\u2013')} {x.pl === '1' ? 'player' : 'players'} · Age {e.age}</Text>
                <View style={s.gxF}>
                  <Text style={s.gxP}>{rs(e.pr)}<Text style={s.gxPs}>/hr</Text></Text>
                  <Pressable style={s.bookBtn} onPress={() => navigation.navigate('Book', { gi })}><Text style={s.bookT}>Book →</Text></Pressable>
                </View>
              </View>
            </Pressable>
          )
        })
      ) : (
        <View>
          <Empty icon="search" title="No games found" sub="Try a different keyword or loosen your filters." />
          <Btn label="Reset all" kind="soft" onPress={() => { setQ(''); setCat('All'); reset() }} />
        </View>
      )}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.ov} onPress={() => setOpen(false)} />
        <SafeAreaView edges={['bottom']} style={s.sheet}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={s.shT}>Filters</Text>
            <Text style={s.secLink} onPress={reset}>Reset</Text>
          </View>
          <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
            <Text style={s.fh}>Platform</Text>
            <View style={s.wrap}>{PLATS.map((p) => <Chip key={p} on={F.plat.indexOf(p) > -1} onPress={() => toggle('plat', p)}>{p}</Chip>)}</View>
            <Text style={s.fh}>Genre</Text>
            <View style={s.wrap}>{GENRES.map((g) => <Chip key={g} on={F.genre.indexOf(g) > -1} onPress={() => toggle('genre', g)}>{g}</Chip>)}</View>
            <Text style={s.fh}>Group size</Text>
            <View style={s.wrap}>{GROUPS.map(([n, l]) => <Chip key={n} on={F.grp === n} onPress={() => setF({ ...F, grp: F.grp === n ? 0 : n })}>{l}</Chip>)}</View>
            <Text style={s.fh}>Price per hour</Text>
            <View style={s.wrap}>{BUDGETS.map((b) => <Chip key={b} on={F.budget === b} onPress={() => setF({ ...F, budget: F.budget === b ? 0 : b })}>Up to {rs(b)}</Chip>)}</View>
            <Text style={s.fh}>Sort by</Text>
            <View style={s.wrap}>{SORTS.map(([k, l]) => <Chip key={k} on={F.sort === k} onPress={() => setF({ ...F, sort: k })}>{l}</Chip>)}</View>
          </ScrollView>
          <Btn label={'Show ' + list.length + ' games'} onPress={() => setOpen(false)} style={{ marginTop: 14 }} />
        </SafeAreaView>
      </Modal>
    </Screen>
  )
}

// ---------------- Game detail ----------------
export function GameDetail({ navigation, route }) {
  const gi = route.params ? route.params.gi : 0
  const x = GAMES[gi]
  if (!x) return <Screen><Header title="Game" onBack={() => navigation.goBack()} /><Empty title="Game not found" /></Screen>
  const e = DET[x.n] || { d: '', f: [], age: 'All ages', pr: 100 }
  const mode = x.pl === '1' ? 'Single player' : x.pl === '2' && x.g === 'Co-op' ? 'Co-op' : 'Multiplayer'
  const cols = String(x.col || '#061a4a,#0a4fd6').split(',')
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={[s.dHero, { backgroundColor: x.img ? C.navy : cols[0] }]}>
          <Pressable onPress={() => navigation.goBack()} style={s.dBack} hitSlop={8}><Ionicons name="chevron-back" size={22} color="#fff" /></Pressable>
          <GameTile g={x} size={110} />
          <Text style={s.dName}>{x.n}</Text>
          <Text style={s.dSub}>{(x.p || x.c)} · {x.g}</Text>
        </View>
        <View style={{ padding: 16 }}>
          <View style={s.dFacts}>
            <DFact icon="people-outline" l="Players" v={String(x.pl).replace('-', '\u2013')} />
            <DFact icon="shield-checkmark-outline" l="Age" v="18+ only" />
            <DFact icon="game-controller-outline" l="Mode" v={mode} />
          </View>
          <AgeNote go={(k) => navigation.navigate('Legal', { k })} style={{ marginTop: 14 }} />
          <Text style={s.dH}>About this game</Text>
          <Text style={s.dP}>{e.d}</Text>
          <Text style={s.dH}>What you get</Text>
          {e.f.map((f) => (
            <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <Ionicons name="checkmark-circle" size={20} color={C.ok} />
              <Text style={s.dP2}>{f}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={s.dFoot}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.gSub}>Price</Text>
            <Text style={s.dPrice}>{rs(e.pr)}<Text style={s.gxPs}>/hr</Text></Text>
          </View>
          <Btn label="Book this game" onPress={() => navigation.navigate('Book', { gi })} style={{ minWidth: 170 }} />
        </View>
      </SafeAreaView>
    </SafeAreaView>
  )
}
const DFact = ({ icon, l, v }) => (
  <View style={s.dF}>
    <Ionicons name={icon} size={18} color={C.p} />
    <Text style={s.dFl}>{l}</Text>
    <Text style={s.dFv}>{v}</Text>
  </View>
)

// ---------------- Offers ----------------
function offerImg(k) {
  if (k === 'PS5') return IMG.ps5
  if (k === 'Offers') return IMG.offers
  return GIMG[k] || null
}

function OfferBanner({ o }) {
  const img = offerImg(o.img)
  return (
    <View style={[s.oBan, { backgroundColor: o.c }]}>
      <View style={[s.oDisc, { backgroundColor: o.a }]} />
      {img ? <Image source={img} style={s.oImg} resizeMode="contain" /> : null}
      <View style={{ flex: 1, zIndex: 2 }}>
        <Text style={s.oTag}>{o.tag}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 10 }}>
          <Text style={[s.oFig, { color: o.a }]}>{o.fig}</Text>
          <Text style={s.oU}>{o.u}</Text>
        </View>
        <Text style={s.oBs}>{o.bs}</Text>
      </View>
    </View>
  )
}

function Benefits({ o }) {
  return (
    <View style={{ gap: 10 }}>
      {o.ben.map(([ic, tx]) => (
        <View key={tx} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={[s.oIc, { backgroundColor: o.c + '22' }]}><Ionicons name={OFFER_ICON[ic] || 'star-outline'} size={16} color={o.c} /></View>
          <Text style={{ flex: 1, color: C.ink, fontSize: 13.5 }}>{tx}</Text>
        </View>
      ))}
    </View>
  )
}

export function Offers({ navigation }) {
  return (
    <Screen>
      <Title>Offers</Title>
      <Text style={s.lead}>Running now at Heritage. Tap an offer to see how to claim it.</Text>
      {OFFERS.map((o) => (
        <Pressable key={o.id} style={[s.oCard, shadow]} onPress={() => navigation.navigate('OfferDetail', { id: o.id })}>
          <OfferBanner o={o} />
          <View style={{ padding: 14 }}>
            <Text style={s.oNm}>{o.n}</Text>
            <Text style={s.oSb}>{o.sub}</Text>
            <View style={{ marginTop: 12 }}><Benefits o={o} /></View>
            <View style={s.oFt}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="calendar-outline" size={14} color={C.muted} />
                <Text style={s.oFtT}>Valid till {o.valid}</Text>
              </View>
              <Text style={[s.secLink, { color: o.c }]}>View details ›</Text>
            </View>
          </View>
        </Pressable>
      ))}
    </Screen>
  )
}

export function OfferDetail({ navigation, route }) {
  const o = OFFERS.find((x) => x.id === (route.params && route.params.id))
  const [copied, setCopied] = useState(false)
  if (!o) return <Screen><Header title="Offer" onBack={() => navigation.goBack()} /><Empty title="Offer not found" /></Screen>
  const copy = async () => {
    try { await Clipboard.setStringAsync(o.code); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch (e) { Alert.alert('Code', o.code) }
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ marginHorizontal: -4, marginTop: -8 }}><Header title="Offers" onBack={() => navigation.goBack()} /></View>
      <OfferBanner o={o} />
      <Text style={s.odN}>{o.n}</Text>
      <Text style={s.odD}>{o.desc}</Text>
      <View style={s.facts}>
        {[['calendar-outline', 'Valid till', o.valid], ['pricetag-outline', 'Days', o.days], ['time-outline', 'Time', o.time]].map(([ic, l, v]) => (
          <View key={l} style={s.fct}>
            <Ionicons name={ic} size={16} color={o.c} />
            <Text style={s.fctL}>{l}</Text>
            <Text style={s.fctV}>{v}</Text>
          </View>
        ))}
      </View>
      <Text style={s.oh}>What you get</Text>
      <Card><Benefits o={o} /></Card>
      <Text style={s.oh}>How to claim</Text>
      <Card>
        {o.steps.map((st, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
            <View style={[s.num, { backgroundColor: o.c }]}><Text style={s.numT}>{i + 1}</Text></View>
            <Text style={{ flex: 1, color: C.ink, lineHeight: 20 }}>{st}</Text>
          </View>
        ))}
      </Card>
      <Text style={s.oh}>Offer code</Text>
      <View style={s.code}>
        <View style={{ flex: 1 }}>
          <Text style={s.codeS}>Apply on the payment page, or show at the counter</Text>
          <Text style={[s.codeB, { color: o.c }]}>{o.code}</Text>
        </View>
        <Pressable style={s.copy} onPress={copy}>
          <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={C.p} />
          <Text style={s.secLink}>{copied ? 'Copied' : 'Copy'}</Text>
        </Pressable>
      </View>
      <Text style={s.oh}>Terms</Text>
      <Card>
        {o.terms.map((tx) => (
          <View key={tx} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
            <Text style={{ color: C.muted }}>•</Text>
            <Text style={{ flex: 1, color: C.muted, lineHeight: 19, fontSize: 13 }}>{tx}</Text>
          </View>
        ))}
      </Card>
      <Btn label="Book a slot" onPress={() => navigation.navigate('Book')} style={{ marginTop: 10 }} />
    </Screen>
  )
}

// ---------------- Notifications ----------------
const NT_COL = { ok: [C.ok, '#e8f7ee'], bad: [C.bad, '#fdecea'], gold: [C.gold, C.goldBg], '': [C.p, '#e7f2ff'] }
const NT_FILTERS = ['All', 'Bookings', 'Offers', 'Updates']

// work out category + picture for a notification (booking ones show the game)
function ntInfo(n, bookings) {
  const m = /^(bk-x-|bk-|pay-|rm-)(.+)$/.exec(n.id)
  if (m) {
    const b = bookings.find((x) => x.id === m[2])
    return { cat: 'Bookings', game: b ? gbyname(b.gn) : null }
  }
  if (n.id === 'off-week') return { cat: 'Offers', banner: IMG.banner }
  if (n.id.indexOf('off-') === 0) return { cat: 'Offers', tile: IMG.offers }
  if (n.id === 'welcome') return { cat: 'Updates', banner: IMG.update }
  return { cat: 'Updates' }
}

export function Notifications({ navigation }) {
  const app = useApp()
  const [f, setF] = useState('All')
  const base = useMemo(() => buildNotifs(app.bookings, app.nbase), [app.bookings, app.nbase])
  const list = useMemo(() => {
    const age = { id: 'age-18', ic: 'shield-checkmark-outline', k: '', t: 'Adults only: 18+', p: 'Accounts and bookings are for players aged 18 and above. Read our Children’s Data & Age Policy.', ts: app.nbase - 172800000, go: 'AgePolicy' }
    return base.concat([age]).sort((a, b) => b.ts - a.ts).map((n) => ({ ...n, ...ntInfo(n, app.bookings) }))
  }, [base, app.bookings, app.nbase])
  const isNew = (n) => app.read.indexOf(n.id) < 0
  const unread = list.filter(isNew)
  const shown = list.filter((n) => f === 'All' || n.cat === f)
  const dayStart = new Date().setHours(0, 0, 0, 0)
  const groups = [['Today', shown.filter((n) => n.ts >= dayStart)], ['Earlier', shown.filter((n) => n.ts < dayStart)]].filter((g) => g[1].length)
  const tabGo = ['Bookings', 'Offers', 'Games']

  const open = (n) => {
    app.markRead([n.id])
    if (n.go === 'AgePolicy') return navigation.navigate('Legal', { k: 'children' })
    if (!n.go) return
    if (tabGo.indexOf(n.go) >= 0) navigation.navigate('Tabs', { screen: n.go })
    else navigation.navigate(n.go)
  }

  const card = (n) => {
    const [fg, bg] = NT_COL[n.k] || NT_COL['']
    const fresh = isNew(n)
    return (
      <Pressable key={n.id} style={({ pressed }) => [nz.card, fresh && nz.cardNew, pressed && { opacity: 0.9 }]} onPress={() => open(n)}>
        {n.banner ? <Image source={n.banner} style={nz.banner} resizeMode="cover" /> : null}
        <View style={nz.row}>
          <View style={nz.media}>
            {n.game ? (
              <GameTile g={n.game} size={52} />
            ) : n.tile ? (
              <Image source={n.tile} style={nz.tile} resizeMode="contain" />
            ) : (
              <View style={[nz.tile, { backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons name={n.ic} size={26} color={fg} />
              </View>
            )}
            <View style={[nz.badge, { backgroundColor: fg }]}><Ionicons name={n.ic} size={11} color="#fff" /></View>
          </View>
          <View style={{ flex: 1 }}>
            <View style={nz.meta}>
              <Text style={[nz.cat, { color: fg }]}>{n.cat.toUpperCase()}</Text>
              <Text style={nz.ago}>{agoText(n.ts)}</Text>
            </View>
            <Text style={nz.t}>{n.t}</Text>
            <Text style={nz.p}>{n.p}</Text>
          </View>
          {fresh ? <View style={nz.dot} /> : null}
        </View>
      </Pressable>
    )
  }

  return (
    <Screen>
      <Header title="Notifications" sub="Stay updated" onBack={() => navigation.goBack()} />
      <View style={[nz.sum, shadow]}>
        <View style={nz.sumIc}><Ionicons name={unread.length ? 'notifications' : 'notifications-outline'} size={24} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={nz.sumT}>{unread.length ? unread.length + ' new ' + (unread.length === 1 ? 'notification' : 'notifications') : 'You are all caught up'}</Text>
          <Text style={nz.sumS}>Bookings, payments, offers and cafe updates</Text>
        </View>
        {unread.length ? (
          <Pressable style={nz.markBtn} onPress={() => app.markRead(list.map((n) => n.id))}><Text style={nz.markT}>Mark all read</Text></Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {NT_FILTERS.map((k) => {
          const c = k === 'All' ? list.length : list.filter((n) => n.cat === k).length
          return <Chip key={k} on={f === k} onPress={() => setF(k)}>{k} {c}</Chip>
        })}
      </ScrollView>

      {!groups.length ? <Empty icon="notifications-off-outline" title="Nothing here yet" sub="New updates will show up in this list." /> : null}
      {groups.map(([label, items]) => (
        <View key={label}>
          <Text style={nz.grp}>{label}</Text>
          {items.map(card)}
        </View>
      ))}
    </Screen>
  )
}

const nz = StyleSheet.create({
  sum: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.navy, borderRadius: 20, padding: 14 },
  sumIc: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' },
  sumT: { color: '#fff', fontWeight: '900', fontSize: 16 },
  sumS: { color: '#aac4ee', fontSize: 12, marginTop: 2 },
  markBtn: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 },
  markT: { color: '#fff', fontWeight: '800', fontSize: 12 },
  grp: { fontSize: 13, fontWeight: '900', color: C.muted, letterSpacing: 1.2, marginTop: 18, marginBottom: 10, textTransform: 'uppercase' },
  card: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: C.line, marginBottom: 12, overflow: 'hidden', ...shadow },
  cardNew: { borderColor: C.p, borderWidth: 1.5 },
  banner: { width: '100%', aspectRatio: 2.6, backgroundColor: '#e7f2ff' },
  row: { flexDirection: 'row', gap: 12, padding: 12 },
  media: { width: 56, height: 56 },
  tile: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#fff' },
  badge: { position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 10.5, fontWeight: '900', letterSpacing: 1.1 },
  ago: { fontSize: 11.5, color: C.muted, fontWeight: '600' },
  t: { fontSize: 15.5, fontWeight: '900', color: C.ink, marginTop: 3 },
  p: { color: '#2a3b63', fontSize: 13, lineHeight: 19, marginTop: 3 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#ff3b3b', marginTop: 4 },
})

const s = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '900', color: C.ink, marginBottom: 12 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingLeft: 12, paddingRight: 10, borderRadius: 20, backgroundColor: C.navy, ...shadow },
  barLogo: { width: 78, height: 44 },
  barTxt: { flex: 1, color: '#cfeeff', fontWeight: '800', fontSize: 12, letterSpacing: 2 },
  bell: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff3b3b' },
  hero: { marginTop: 14, borderRadius: 24, backgroundColor: C.p, padding: 18, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', ...shadow },
  tag: { alignSelf: 'flex-start', fontSize: 10, fontWeight: '700', color: '#fff', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  on: { marginTop: 10, fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: C.cyan },
  h1: { fontSize: 22, fontWeight: '900', fontStyle: 'italic', color: '#fff', lineHeight: 26 },
  sub: { marginTop: 8, fontSize: 12, color: '#dbe8ff' },
  cta: { alignSelf: 'flex-start', marginTop: 14, backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
  ctaT: { fontWeight: '800', fontSize: 13, color: C.p },
  heroTxt: { flex: 1, minWidth: 0, zIndex: 2 },
  heroImg: { flexShrink: 0, marginRight: -6 },
  quick: { flexDirection: 'row', marginTop: 14, backgroundColor: C.card, borderRadius: 20, paddingVertical: 12, ...shadow },
  q: { flex: 1, alignItems: 'center', gap: 6 },
  qImg: { width: 44, height: 44 },
  qT: { fontSize: 10.5, fontWeight: '700', color: C.ink, textAlign: 'center' },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
  secTitle: { fontSize: 16, fontWeight: '800', color: C.ink },
  secLink: { fontSize: 12.5, fontWeight: '800', color: C.p },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  game: { width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: C.card, borderRadius: 16, ...shadow },
  gImg: { width: 42, height: 42 },
  gName: { fontSize: 13, fontWeight: '800', color: C.ink },
  gSub: { fontSize: 11, color: C.muted, marginTop: 1 },
  banner: { width: '100%', aspectRatio: 2.4, borderRadius: 18 },
  upd: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, backgroundColor: C.card, borderRadius: 16, ...shadow },
  updImg: { width: 54, height: 54, borderRadius: 12 },
  updT: { flex: 1, fontSize: 13, fontWeight: '700', color: C.ink },
  foot: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginTop: 24 },
  footLink: { fontSize: 11, fontWeight: '700', color: C.p },
  footTxt: { fontSize: 11, color: C.muted },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 16, paddingLeft: 12, paddingRight: 6, borderWidth: 1, borderColor: C.line },
  searchIn: { flex: 1, height: 46, color: C.ink, fontSize: 14.5 },
  filtBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#e7f2ff', alignItems: 'center', justifyContent: 'center' },
  filtN: { position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' },
  filtNT: { color: '#fff', fontSize: 10, fontWeight: '900' },
  count: { color: C.muted, fontSize: 13 },
  gx: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 18, padding: 12, marginBottom: 12, ...shadow },
  gxK: { fontSize: 10.5, fontWeight: '800', color: C.p, letterSpacing: 0.8 },
  gxN: { fontSize: 17, fontWeight: '900', color: C.ink, marginTop: 2 },
  gxM: { fontSize: 12, color: C.muted, marginTop: 3 },
  gxF: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  gxP: { fontSize: 18, fontWeight: '900', color: C.ink },
  gxPs: { fontSize: 12, color: C.muted, fontWeight: '700' },
  bookBtn: { backgroundColor: C.p, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 12 },
  bookT: { color: '#fff', fontWeight: '800', fontSize: 12.5 },
  ov: { flex: 1, backgroundColor: 'rgba(6,26,74,0.45)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  shT: { fontSize: 18, fontWeight: '900', color: C.ink },
  fh: { fontSize: 14, fontWeight: '800', color: C.ink, marginTop: 16, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dHero: { alignItems: 'center', paddingTop: 56, paddingBottom: 26, paddingHorizontal: 16, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  dBack: { position: 'absolute', left: 14, top: 14, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  dName: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 14, textAlign: 'center' },
  dSub: { color: '#dbe8ff', marginTop: 4, fontWeight: '700' },
  dFacts: { flexDirection: 'row', gap: 10 },
  dF: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, alignItems: 'center', gap: 4, ...shadow },
  dFl: { fontSize: 11, color: C.muted, fontWeight: '700' },
  dFv: { fontSize: 14, color: C.ink, fontWeight: '900', textAlign: 'center' },
  dH: { fontSize: 17, fontWeight: '900', color: C.ink, marginTop: 20 },
  dP: { color: '#2a3b63', lineHeight: 22, marginTop: 8, fontSize: 14.5 },
  dP2: { color: C.ink, fontSize: 14.5, flex: 1 },
  dFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
  dPrice: { fontSize: 24, fontWeight: '900', color: C.ink },
  lead: { color: C.muted, marginBottom: 14, lineHeight: 20 },
  oCard: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', marginBottom: 14 },
  oBan: { flexDirection: 'row', alignItems: 'center', padding: 16, minHeight: 130, overflow: 'hidden', borderRadius: 20 },
  oDisc: { position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: 80, opacity: 0.22 },
  oImg: { position: 'absolute', right: 8, bottom: 6, width: 100, height: 100, opacity: 0.95 },
  oTag: { alignSelf: 'flex-start', fontSize: 10.5, fontWeight: '800', color: '#fff', backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  oFig: { fontSize: 38, fontWeight: '900' },
  oU: { fontSize: 16, fontWeight: '900', color: '#fff' },
  oBs: { color: '#fff', fontWeight: '700', marginTop: 6, fontSize: 13 },
  oNm: { fontSize: 18, fontWeight: '900', color: C.ink },
  oSb: { color: C.muted, marginTop: 4, lineHeight: 19 },
  oIc: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  oFt: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  oFtT: { color: C.muted, fontSize: 12 },
  odN: { fontSize: 24, fontWeight: '900', color: C.ink, marginTop: 16 },
  odD: { color: '#2a3b63', lineHeight: 22, marginTop: 8 },
  facts: { flexDirection: 'row', gap: 10, marginTop: 14 },
  fct: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 10, gap: 3 },
  fctL: { fontSize: 11, color: C.muted, fontWeight: '700' },
  fctV: { fontSize: 13, color: C.ink, fontWeight: '800' },
  oh: { fontSize: 16, fontWeight: '900', color: C.ink, marginTop: 18, marginBottom: 8 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  numT: { color: '#fff', fontWeight: '900', fontSize: 12 },
  code: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: C.line },
  codeS: { color: C.muted, fontSize: 11.5 },
  codeB: { fontSize: 24, fontWeight: '900', letterSpacing: 2, marginTop: 2 },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#e7f2ff', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  nt: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: 'transparent' },
  ntIc: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ntT: { fontWeight: '900', color: C.ink, fontSize: 14.5 },
  ntP: { color: '#2a3b63', fontSize: 13, lineHeight: 18, marginTop: 2 },
  ntA: { color: C.muted, fontSize: 11.5, marginTop: 4 },
  newDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.p, marginTop: 4 },
})

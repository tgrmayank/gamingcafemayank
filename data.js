// All app data and pure helper functions (games, prices, offers, coupons, barcode, notifications)

export const GAMES = [
 {
  "n": "EA Sports FC 25",
  "c": "Console",
  "p": "PS5",
  "g": "Sports",
  "pl": "1-4",
  "col": "#0a8f4e,#43d17a",
  "ab": "FC"
 },
 {
  "n": "GTA V",
  "c": "Console",
  "p": "PS5 / PS4",
  "g": "Action",
  "pl": "1",
  "col": "#1b1b2f,#e07b00",
  "ab": "GTA"
 },
 {
  "n": "Tekken 8",
  "c": "Console",
  "p": "PS5",
  "g": "Fighting",
  "pl": "1-2",
  "col": "#8b0000,#ff5252",
  "ab": "T8"
 },
 {
  "n": "Mortal Kombat 1",
  "c": "Console",
  "p": "PS5",
  "g": "Fighting",
  "pl": "1-2",
  "col": "#5a0a0a,#d4a017",
  "ab": "MK"
 },
 {
  "n": "God of War Ragnarok",
  "c": "Console",
  "p": "PS5 / PS4",
  "g": "Adventure",
  "pl": "1",
  "col": "#2c3e50,#6aa6c9",
  "ab": "GoW"
 },
 {
  "n": "Spider-Man 2",
  "c": "Console",
  "p": "PS5",
  "g": "Action",
  "pl": "1",
  "col": "#b3001b,#1e3c9c",
  "ab": "SM2"
 },
 {
  "n": "Call of Duty",
  "c": "Console",
  "p": "PS5",
  "g": "Shooter",
  "pl": "1-4",
  "col": "#2b2b2b,#6b7a3c",
  "ab": "CoD"
 },
 {
  "n": "NBA 2K25",
  "c": "Console",
  "p": "PS5",
  "g": "Sports",
  "pl": "1-4",
  "col": "#c4501a,#ffa24a",
  "ab": "2K"
 },
 {
  "n": "WWE 2K24",
  "c": "Console",
  "p": "PS5",
  "g": "Fighting",
  "pl": "1-4",
  "col": "#7a0f0f,#e0a100",
  "ab": "WWE"
 },
 {
  "n": "Gran Turismo 7",
  "c": "Console",
  "p": "PS5",
  "g": "Racing",
  "pl": "1-2",
  "col": "#0a4fd6,#29b6f6",
  "ab": "GT7"
 },
 {
  "n": "Need for Speed",
  "c": "Console",
  "p": "PS4",
  "g": "Racing",
  "pl": "1-2",
  "col": "#0f6a8a,#2ee6d0",
  "ab": "NFS"
 },
 {
  "n": "It Takes Two",
  "c": "Console",
  "p": "PS5",
  "g": "Co-op",
  "pl": "2",
  "col": "#c2185b,#ff8fb3",
  "ab": "ITT"
 },
 {
  "n": "Pool Table",
  "c": "Table",
  "g": "Shoot & Play",
  "pl": "2-4",
  "img": "pool",
  "tag": "Table"
 },
 {
  "n": "Table Tennis",
  "c": "Table",
  "g": "Play Together",
  "pl": "2-4",
  "img": "tt",
  "tag": "Table"
 },
 {
  "n": "Carrom",
  "c": "Table",
  "g": "Striker Fun",
  "pl": "2-4",
  "img": "carrom",
  "tag": "Table"
 },
 {
  "n": "Chess",
  "c": "Board & Cards",
  "g": "Think & Win",
  "pl": "2",
  "img": "chess",
  "tag": "Board"
 },
 {
  "n": "UNO",
  "c": "Board & Cards",
  "g": "Card Fun",
  "pl": "2-8",
  "img": "uno",
  "tag": "Cards"
 },
 {
  "n": "Ludo",
  "c": "Board & Cards",
  "g": "Play Together",
  "pl": "2-4",
  "img": "ludo",
  "tag": "Board"
 }
]

export const DET = {
 "EA Sports FC 25": {
  "d": "Football ka sabse popular game. Apni favourite team chuno aur dosto ke saath head-to-head match khelo.",
  "f": [
   "Local multiplayer up to 4 players",
   "Real clubs, leagues & players",
   "Quick match & tournament mode"
  ],
  "age": "3+",
  "pr": 150
 },
 "GTA V": {
  "d": "Open-world action game. Los Santos ki duniya me missions, cars aur masti.",
  "f": [
   "Huge open world",
   "Story mode with 3 characters",
   "Fast cars, bikes & helicopters"
  ],
  "age": "18+",
  "pr": 150
 },
 "Tekken 8": {
  "d": "Top-class 3D fighting game. Dost ke saath versus mode me asli muqabla.",
  "f": [
   "2-player versus mode",
   "Big roster of fighters",
   "Great for friendly battles"
  ],
  "age": "16+",
  "pr": 150
 },
 "Mortal Kombat 1": {
  "d": "Brutal fighting action with powerful combos and fatalities.",
  "f": [
   "2-player versus mode",
   "Cinematic story mode",
   "Kameo fighter system"
  ],
  "age": "18+",
  "pr": 150
 },
 "God of War Ragnarok": {
  "d": "Kratos aur Atreus ki epic Norse adventure. Story-driven single player game.",
  "f": [
   "Cinematic storytelling",
   "Intense boss fights",
   "Stunning PS5 graphics"
  ],
  "age": "18+",
  "pr": 150
 },
 "Spider-Man 2": {
  "d": "New York ki sadkon par Peter aur Miles ke saath web-swinging action.",
  "f": [
   "Swing across open-world NYC",
   "Play as two Spider-Men",
   "Fast, fluid combat"
  ],
  "age": "12+",
  "pr": 150
 },
 "Call of Duty": {
  "d": "Fast-paced shooter. Team banao aur multiplayer matches jeeto.",
  "f": [
   "Team-based multiplayer",
   "Single-player campaign",
   "Great with a squad"
  ],
  "age": "18+",
  "pr": 150
 },
 "NBA 2K25": {
  "d": "Realistic basketball simulation with real NBA teams and players.",
  "f": [
   "Up to 4 players",
   "Real NBA teams",
   "Quick play & season mode"
  ],
  "age": "3+",
  "pr": 150
 },
 "WWE 2K24": {
  "d": "Wrestling ka maza. Apne favourite superstar ke saath ring me utro.",
  "f": [
   "Up to 4 players",
   "Superstars & legends",
   "Ladder, cage & tag matches"
  ],
  "age": "16+",
  "pr": 150
 },
 "Gran Turismo 7": {
  "d": "Realistic racing simulator with licensed cars and real tracks.",
  "f": [
   "Split-screen racing",
   "Hundreds of real cars",
   "Beautiful tracks"
  ],
  "age": "3+",
  "pr": 150
 },
 "Need for Speed": {
  "d": "Street racing, drifting aur police chases. Pure adrenaline.",
  "f": [
   "Split-screen racing",
   "Car customisation",
   "Street race events"
  ],
  "age": "12+",
  "pr": 120
 },
 "It Takes Two": {
  "d": "Sirf 2 players ke liye bana co-op adventure. Dost ke saath mil kar puzzles solve karo.",
  "f": [
   "Dedicated 2-player co-op",
   "Creative puzzles & levels",
   "Award-winning game"
  ],
  "age": "12+",
  "pr": 150
 },
 "Pool Table": {
  "d": "Professional-size pool table. Dosto ke saath frame lagao aur best shooter bano.",
  "f": [
   "Full-size table",
   "Cues & balls provided",
   "Perfect for 2-4 players"
  ],
  "age": "All ages",
  "pr": 200
 },
 "Table Tennis": {
  "d": "Fast aur fun table tennis. Singles ya doubles dono khel sakte ho.",
  "f": [
   "Standard TT table",
   "Bats & balls provided",
   "Singles & doubles"
  ],
  "age": "All ages",
  "pr": 100
 },
 "Carrom": {
  "d": "Classic striker game. Family aur dosto ke saath timeless fun.",
  "f": [
   "Full-size board",
   "Striker & coins provided",
   "Singles & doubles"
  ],
  "age": "All ages",
  "pr": 60
 },
 "Chess": {
  "d": "Dimaag ka game. Apni strategy dikhao aur muqabla jeeto.",
  "f": [
   "Tournament-style set",
   "Quiet, comfortable table",
   "Chess clock on request"
  ],
  "age": "All ages",
  "pr": 50
 },
 "UNO": {
  "d": "Simple rules, bahut saara maza. Group ke saath khelne ka best card game.",
  "f": [
   "Up to 8 players",
   "Easy to learn",
   "Great for big groups"
  ],
  "age": "7+",
  "pr": 50
 },
 "Ludo": {
  "d": "Sabka favourite board game. Dosto ke saath dice roll karo aur sabse pehle ghar pahuncho.",
  "f": [
   "2-4 players",
   "Easy to learn",
   "Fun for all ages"
  ],
  "age": "All ages",
  "pr": 50
 }
}

export const OFFERS = [
 {
  "id": "weekday",
  "n": "Weekday 30% Off",
  "img": "PS5",
  "c": "#0a4fd6",
  "a": "#29b6f6",
  "p": "p1",
  "tag": "Mon to Thu",
  "fig": "30%",
  "u": "OFF",
  "bs": "Gaming & table bookings",
  "sub": "Quiet weekday hours, full console and table access at a lower rate.",
  "ben": [
   [
    "clock",
    "Applies from 11 AM to 4 PM"
   ],
   [
    "pad",
    "Valid on every console game and table"
   ],
   [
    "users",
    "Works for solo and group sessions"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "Mon to Thu",
  "time": "11 AM to 4 PM",
  "code": "WEEK30",
  "desc": "Skip the weekend rush. Book any slot between 11 AM and 4 PM from Monday to Thursday and get 30% off the hourly rate on consoles and tables.",
  "steps": [
   "Book a slot that starts between 11 AM and 4 PM, Monday to Thursday.",
   "Show the code WEEK30 at the counter before you start.",
   "The discount is applied to your bill when you pay."
  ],
  "terms": [
   "Not valid on public holidays.",
   "Cannot be combined with another offer.",
   "The whole session must fall inside the offer hours.",
   "The cafe may change or withdraw the offer without notice."
  ]
 },
 {
  "id": "squad",
  "n": "Squad Pack",
  "img": "pool",
  "c": "#0e5a47",
  "a": "#e9b44c",
  "p": "p3",
  "tag": "4 or more players",
  "fig": "20%",
  "u": "OFF",
  "bs": "Bring the whole group",
  "sub": "A better rate when your group is four or more.",
  "ben": [
   [
    "users",
    "20% off for groups of 4 and above"
   ],
   [
    "clock",
    "Any day, any time slot"
   ],
   [
    "star",
    "Priority on the table you ask for"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "All days",
  "time": "Any time",
  "code": "SQUAD20",
  "desc": "Coming in with friends, a team or a class group? Book for four or more players and the whole session is 20% cheaper.",
  "steps": [
   "Book your slot and set the player count to 4 or more.",
   "Show the code SQUAD20 at the counter.",
   "Everyone in the group plays at the reduced rate."
  ],
  "terms": [
   "The group must arrive together.",
   "Minimum 4 players for the full session.",
   "Cannot be combined with another offer.",
   "Table is subject to availability."
  ]
 },
 {
  "id": "student",
  "n": "Student Offer",
  "img": "chess",
  "c": "#1d2433",
  "a": "#e9b44c",
  "p": "p2",
  "tag": "With college ID",
  "fig": "15%",
  "u": "OFF",
  "bs": "Monday to Friday",
  "sub": "Show a valid student ID and play for less on weekdays.",
  "ben": [
   [
    "id",
    "15% off with a valid college or school ID"
   ],
   [
    "cal",
    "Valid Monday to Friday"
   ],
   [
    "bolt",
    "Just show your ID at the counter"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "Mon to Fri",
  "time": "Any time",
  "code": "STUDENT15",
  "desc": "Studying nearby? Carry your student ID and get 15% off on weekdays, on any game or table.",
  "steps": [
   "Book your slot or walk in on a weekday.",
   "Show your student ID at the counter.",
   "The discount is applied to your bill."
  ],
  "terms": [
   "Original ID is required, a photo is not accepted.",
   "One ID covers one player.",
   "Not valid on weekends or public holidays.",
   "Cannot be combined with another offer."
  ]
 },
 {
  "id": "night",
  "n": "Night Owl",
  "img": "uno",
  "c": "#2a2f6b",
  "a": "#ff8a3d",
  "p": "p1",
  "tag": "10 PM to 1 AM",
  "fig": "25%",
  "u": "OFF",
  "bs": "Late night sessions",
  "sub": "Late hours are quieter. Take a console for less.",
  "ben": [
   [
    "moon",
    "25% off from 10 PM to 1 AM"
   ],
   [
    "pad",
    "All consoles and board games"
   ],
   [
    "users",
    "Solo or with friends"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "Fri and Sat",
  "time": "10 PM to 1 AM",
  "code": "NIGHT25",
  "desc": "For the late crowd. On Friday and Saturday nights, sessions between 10 PM and 1 AM are 25% off.",
  "steps": [
   "Book a slot that starts at or after 10 PM.",
   "Show the code NIGHT25 at the counter.",
   "The discount is applied when you pay."
  ],
  "terms": [
   "Valid on Friday and Saturday only.",
   "Last session ends at 1 AM.",
   "Cannot be combined with another offer.",
   "Minimum booking of 1 hour."
  ]
 },
 {
  "id": "birthday",
  "n": "Birthday Bash",
  "img": "Offers",
  "c": "#a3273a",
  "a": "#ffc400",
  "p": "p2",
  "tag": "Birthday week",
  "fig": "1 HR",
  "u": "FREE",
  "bs": "For the birthday player",
  "sub": "Celebrate with a game session on the house.",
  "ben": [
   [
    "gift",
    "One free hour for the birthday player"
   ],
   [
    "tag",
    "10% off for the rest of the group"
   ],
   [
    "cal",
    "Valid in your birthday week"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "Birthday week",
  "time": "Any time",
  "code": "BDAY",
  "desc": "Birthday coming up? Book a group session in your birthday week and the birthday player plays one hour free, with 10% off for everyone else.",
  "steps": [
   "Book a group slot of at least 3 players.",
   "Show an ID with your date of birth at the counter.",
   "Free hour and group discount are applied to the bill."
  ],
  "terms": [
   "Minimum 3 players including the birthday player.",
   "ID with date of birth is required.",
   "Free hour applies to one player only.",
   "Book at least one day in advance."
  ]
 },
 {
  "id": "friend",
  "n": "Bring a Friend",
  "img": "ludo",
  "c": "#b3601a",
  "a": "#1d2433",
  "p": "p3",
  "tag": "Both of you save",
  "fig": "₹100",
  "u": "OFF",
  "bs": "On your next booking",
  "sub": "Introduce a friend to Heritage and both of you get a discount.",
  "ben": [
   [
    "users",
    "₹100 off for you and your friend"
   ],
   [
    "user",
    "Friend must be a first time visitor"
   ],
   [
    "rupee",
    "Applied on a booking of ₹400 or more"
   ]
  ],
  "valid": "31 Jan 2027",
  "days": "All days",
  "time": "Any time",
  "code": "FRIEND100",
  "desc": "Bring someone who has never visited Heritage. When you both play a session, each of you gets ₹100 off the bill.",
  "steps": [
   "Come in together and book a session.",
   "Tell the counter your friend is a first time visitor.",
   "Both bills get ₹100 off."
  ],
  "terms": [
   "Friend must be visiting for the first time.",
   "Minimum bill of ₹400 each.",
   "One use per friend.",
   "Cannot be combined with another offer."
  ]
 }
]

const C128 = ["212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412", "211214", "211232", "2331112"]


export const GCATS = ['All', 'Console', 'Table', 'Board & Cards']
export const BOOK_CATS = ['Console', 'Table', 'Board & Cards']
export const OPEN = 11
export const CLOSE = 23
export const UPI_ID = 'heritagegaming@upi'
export const UPI_NAME = 'Heritage Gaming Cafe'
export const QR_SECS = 120
export const SUPPORT_EMAIL = 'legal@tgrdigitalagency.online'
export const POLICY_VERSION = 'v2.0 27-Nov-2026'

export const OFFER_ICON = {
  clock: 'time-outline', users: 'people-outline', tag: 'pricetag-outline', gift: 'gift-outline',
  cal: 'calendar-outline', id: 'card-outline', moon: 'moon-outline', copy: 'copy-outline',
  shield: 'shield-checkmark-outline', bolt: 'flash-outline', rupee: 'cash-outline',
  pad: 'game-controller-outline', star: 'star-outline', user: 'person-outline',
}

// ---------- small helpers ----------
export const rate = (x) => (DET[x.n] || { pr: 100 }).pr
export const gmax = (x) => { const m = String(x.pl).split('-'); return +m[m.length - 1] }
export const gmin = (x) => +String(x.pl).split('-')[0]
export const gbyname = (n) => GAMES.find((g) => g.n === n) || null
export const hf = (h) => (h % 12 || 12) + ':00 ' + (h >= 12 ? 'PM' : 'AM')
export const bkhs = (t) => (t % 12 || 12) + ' ' + (t >= 12 ? 'PM' : 'AM')
export const trange = (h, n) => hf(h) + ' - ' + hf(h + n)
const p2 = (n) => ('0' + n).slice(-2)
export const dk = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())
export const dparse = (k) => { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]) }
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MOL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const wdShort = (d) => WD[d.getDay()]
export const monShort = (d) => MO[d.getMonth()]
export const dlabel = (k) => { const d = dparse(k); return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MO[d.getMonth()] }
export const dlong = (k) => { const d = dparse(k); return WDL[d.getDay()] + ', ' + d.getDate() + ' ' + MOL[d.getMonth()] }
export const nextDays = (n = 7) => {
  const out = []
  for (let j = 0; j < n; j++) { const d = new Date(); d.setDate(d.getDate() + j); out.push({ key: dk(d), d, j }) }
  return out
}
export const rs = (n) => {
  const frac = Math.round(n * 100) % 100 !== 0
  return '\u20B9' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: frac ? 2 : 0, maximumFractionDigits: 2 })
}
export const fmtPhone = (p) => (p ? '+91 ' + p.slice(0, 5) + ' ' + p.slice(5) : '')
export const validName = (n) => String(n || '').trim().replace(/\s+/g, ' ').length >= 2
export const validPhone = (p) => /^[6-9]\d{9}$/.test(String(p || ''))
export const newId = () => 'HG' + Math.random().toString(36).slice(2, 8).toUpperCase()
export const tokenFor = (date, id) => 'HGC-' + String(date).replace(/-/g, '') + '-' + String(id).slice(-4)

export const isPast = (b) => {
  const e = dparse(b.date)
  e.setHours(b.h + b.hrs)
  return e < new Date()
}
export const bkKind = (b) => (b.st === 'cancelled' ? 'cx' : isPast(b) ? 'dn' : 'up')
export const sortKey = (b) => b.date + ('0' + b.h).slice(-2)

// is this start hour free for the chosen game/date/duration?
export function slotOk(h, B, bookings) {
  const now = new Date()
  if (B.date === dk(now) && h <= now.getHours()) return false
  if (h + B.hrs > CLOSE) return false
  if (B.gi < 0) return true
  const gn = GAMES[B.gi].n
  for (const b of bookings) {
    if (b.st === 'confirmed' && b.gn === gn && b.date === B.date && h < b.h + b.hrs && b.h < h + B.hrs) return false
  }
  return true
}

// ---------- coupons ----------
export const COUPONS = [
  { c: 'WEEK30', t: '30% off, Mon to Thu, 11 AM to 4 PM', f: (c) => {
    if (c.dow < 1 || c.dow > 4) return 'Only Monday to Thursday'
    if (c.s < 11 || c.e > 16) return 'Session must be within 11 AM to 4 PM'
    return Math.round(c.t * 0.3) } },
  { c: 'SQUAD20', t: '20% off for 4 or more players', f: (c) => {
    if (c.pl < 4) return 'Needs 4 or more players'
    return Math.round(c.t * 0.2) } },
  { c: 'STUDENT15', t: '15% off, Mon to Fri, with student ID', f: (c) => {
    if (c.dow < 1 || c.dow > 5) return 'Only Monday to Friday'
    return Math.round(c.t * 0.15) } },
  { c: 'NIGHT25', t: '25% off, Fri and Sat, 10 PM onwards', f: (c) => {
    if (c.dow !== 5 && c.dow !== 6) return 'Only Friday and Saturday'
    if (c.s < 22) return 'Session must start at 10 PM or later'
    return Math.round(c.t * 0.25) } },
  { c: 'BDAY', t: '1 free hour for the birthday player, 10% off the rest', f: (c) => {
    if (c.pl < 3) return 'Needs 3 or more players'
    return Math.round(c.r + (c.t - c.r) * 0.1) } },
  { c: 'FRIEND100', t: '\u20B9100 off for you and a first time friend', f: (c) => {
    if (c.t < 400) return 'Needs a bill of \u20B9400 or more'
    return 100 } },
]

export function checkCoupon(code, B) {
  const x = GAMES[B.gi]
  if (!x || B.time === null || B.time === undefined) return { ok: false, why: 'Pick a time first' }
  const r = rate(x)
  const t = r * B.hrs
  const c = { r, t, s: B.time, e: B.time + B.hrs, dow: dparse(B.date).getDay(), pl: B.pl }
  const k = COUPONS.find((o) => o.c === code)
  if (!k) return { ok: false, why: 'Invalid code' }
  const v = k.f(c)
  return typeof v === 'number' ? { ok: true, d: Math.min(t, v) } : { ok: false, why: v }
}

// bill for a booking in progress
export function calc(B) {
  const x = GAMES[B.gi]
  const r = x ? rate(x) : 0
  const t = r * B.hrs
  let d = 0
  if (B.coupon) { const v = checkCoupon(B.coupon, B); if (v.ok) d = v.d }
  const ex = B.method === 'cafe' ? 0 : (B.extra || 0)
  const total = Math.round((t - d + ex) * 100) / 100
  return { r, t, d, ex, total }
}

// ---------- Code128 barcode: returns bar rectangles ----------
export function code128(str) {
  const s = String(str).replace(/[^\x20-\x7e]/g, '')
  const codes = [104]
  let sum = 104
  for (let i = 0; i < s.length; i++) { const v = s.charCodeAt(i) - 32; codes.push(v); sum += v * (i + 1) }
  codes.push(sum % 103, 106)
  let x = 10
  const bars = []
  codes.forEach((c) => {
    const p = C128[c]
    for (let j = 0; j < p.length; j++) {
      const w = +p[j]
      if (j % 2 === 0) bars.push({ x, w })
      x += w
    }
  })
  return { bars, width: x + 10 }
}

// ---------- notifications (built from bookings) ----------
export function agoText(t) {
  const m = Math.floor((Date.now() - t) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return m + ' min ago'
  const h = Math.floor(m / 60)
  if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago')
  const d = Math.floor(h / 24)
  if (d < 7) return d + (d === 1 ? ' day ago' : ' days ago')
  const dt = new Date(t)
  return dt.getDate() + ' ' + MO[dt.getMonth()]
}

export function buildNotifs(bookings, base) {
  const L = []
  const today = new Date().toDateString()
  bookings.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).forEach((b) => {
    const when = dlabel(b.date) + ', ' + trange(b.h, b.hrs)
    const t = b.createdAt || b.ts || 0
    if (b.st === 'cancelled') {
      L.push({ id: 'bk-x-' + b.id, ic: 'close-circle-outline', k: 'bad', t: 'Booking cancelled', p: b.gn + ' on ' + when + ' was cancelled.', ts: b.cancelledAt || t, go: 'Bookings' })
      return
    }
    L.push({ id: 'bk-' + b.id, ic: 'checkmark-circle-outline', k: 'ok', t: 'Booking confirmed', p: b.gn + ', ' + when + '. Booking ID ' + b.id + '.', ts: t, go: 'Bookings' })
    if (b.paymentStatus === 'Pending' && b.method === 'UPI')
      L.push({ id: 'pay-' + b.id, ic: 'wallet-outline', k: 'gold', t: 'Payment awaiting verification', p: 'The cafe will verify your UPI payment of ' + rs(b.total) + ' soon. Your slot is reserved.', ts: t + 1, go: 'Bookings' })
    if (!isPast(b) && dparse(b.date).toDateString() === today)
      L.push({ id: 'rm-' + b.id, ic: 'time-outline', k: '', t: 'Your session is today', p: b.gn + ' at ' + hf(b.h) + '. Please arrive 5 minutes early.', ts: Date.now(), go: 'Bookings' })
  })
  L.push({ id: 'off-student', ic: 'pricetag-outline', k: 'gold', t: 'Student offer: 15% off', p: 'Use code STUDENT15 on the payment page, Monday to Friday.', ts: base - 3600000, go: 'Offers' })
  L.push({ id: 'off-week', ic: 'gift-outline', k: 'gold', t: 'Weekday 30% off', p: 'Book between 11 AM and 4 PM, Monday to Thursday, with code WEEK30.', ts: base - 7200000, go: 'Offers' })
  L.push({ id: 'welcome', ic: 'game-controller-outline', k: '', t: 'Welcome to Heritage Gaming Cafe', p: 'Pick a game, choose a slot and pay with UPI or at the counter.', ts: base - 86400000, go: 'Games' })
  return L.sort((a, b) => b.ts - a.ts)
}

// ---------- support tickets ----------
export const ISSUES = {
  up: [
    ['resched', 'Change date or time', 'Move my slot to another time', 'Booking issue'],
    ['wrong', 'Wrong game, players or details', 'Something in my booking is incorrect', 'Booking issue'],
    ['xc', 'Help cancelling', 'I need help cancelling or a refund', 'Booking issue'],
    ['pay', 'Payment not confirmed', 'Money deducted but booking shows pending', 'Payment / Refund'],
    ['tag', 'Coupon or amount problem', 'Wrong amount or coupon not applied', 'Offer or coupon'],
    ['oth', 'Something else', 'Any other question about this booking', 'Other'],
  ],
  dn: [
    ['miss', 'Slot was not honoured', 'Console or table was not ready on time', 'Booking issue'],
    ['eq', 'Equipment problem', 'Controller, screen, console or game issue', 'Booking issue'],
    ['st', 'Staff or service feedback', 'Tell us about your experience', 'Booking issue'],
    ['ref', 'Refund request', 'I want a refund for this session', 'Payment / Refund'],
    ['pay', 'Payment issue', 'Charged wrongly or paid twice', 'Payment / Refund'],
    ['oth', 'Something else', 'Any other question about this booking', 'Other'],
  ],
  cx: [
    ['ref', 'Refund for cancelled booking', 'Where is my money?', 'Payment / Refund'],
    ['pay', 'Payment issue', 'Charged wrongly or paid twice', 'Payment / Refund'],
    ['mis', 'Cancelled by mistake', 'Please restore my booking', 'Booking issue'],
    ['oth', 'Something else', 'Any other question about this booking', 'Other'],
  ],
}

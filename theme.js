export const C = {
  navy: '#061a4a',
  p: '#0a4fd6',
  cyan: '#29b6f6',
  bg: '#eef6ff',
  card: '#ffffff',
  ink: '#0b1f4d',
  muted: '#5b6b8c',
  line: '#dbe8fb',
  ok: '#16a34a',
  bad: '#d93025',
  gold: '#b45309',
  goldBg: '#fff4dc',
}

export const shadow = {
  shadowColor: '#0a3a9a',
  shadowOpacity: 0.12,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
}

export const IMG = {
  logo: require('./logo.png'),
  ps5: require('./ps5.webp'),
  console: require('./console.webp'),
  bookings: require('./bookings-icon.webp'),
  offers: require('./offers-icon.webp'),
  banner: require('./offer-banner.webp'),
  update: require('./update-photo.webp'),
}

export const GAMES = [
  { name: 'PS5 / PS4', sub: 'Console Gaming', img: require('./ps5.webp') },
  { name: 'Console Games', sub: 'Play Together', img: require('./console.webp') },
  { name: 'Pool Table', sub: 'Shoot & Play', img: require('./game-pool.webp') },
  { name: 'Table Tennis', sub: 'Play Together', img: require('./game-table-tennis.webp') },
  { name: 'Chess', sub: 'Think & Win', img: require('./game-chess.webp') },
  { name: 'Carrom', sub: 'Striker Fun', img: require('./game-carrom.webp') },
  { name: 'UNO', sub: 'Card Fun', img: require('./game-uno.webp') },
  { name: 'Ludo', sub: 'Play Together', img: require('./game-ludo.webp') },
]

// images for games / tables (keys used in data.js)
export const GIMG = {
  pool: require('./game-pool.webp'),
  tt: require('./game-table-tennis.webp'),
  carrom: require('./game-carrom.webp'),
  chess: require('./game-chess.webp'),
  uno: require('./game-uno.webp'),
  ludo: require('./game-ludo.webp'),
}

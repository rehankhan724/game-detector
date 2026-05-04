/** Curated for dashboard cards — images from Steam CDN / official sources */
export const POPULAR_GAMES = [
  {
    id: 1,
    name: 'GTA V',
    gameName: 'Grand Theft Auto V',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg',
    categories: ['Action', 'Open World'],
  },
  {
    id: 2,
    name: 'Cyberpunk 2077',
    gameName: 'Cyberpunk 2077',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg',
    categories: ['Action', 'Open World'],
  },
  {
    id: 5,
    name: 'Call of Duty Warzone',
    gameName: 'Call of Duty Warzone',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1962663/header.jpg',
    categories: ['FPS', 'Battle Royale'],
  },
  {
    id: 4,
    name: 'Fortnite',
    gameName: 'Fortnite',
    image: 'https://images.unsplash.com/photo-1600869009498-8d429f88d4f5?q=80&w=1200',
    categories: ['Battle Royale', 'Action'],
  },
  {
    id: 6,
    name: 'PUBG',
    gameName: 'PUBG: BATTLEGROUNDS',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/578080/header.jpg',
    categories: ['Battle Royale', 'FPS'],
  },
  {
    id: 3,
    name: 'Valorant',
    gameName: 'Valorant',
    image: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?q=80&w=1200',
    categories: ['FPS', 'Action'],
  },
];

export const GAME_CATEGORIES = ['Action', 'FPS', 'Open World', 'Battle Royale'];

export function getGamesByCategory(category) {
  return POPULAR_GAMES.filter((g) => g.categories.includes(category));
}

// All invite content lives here. Edit text/times in this one file.
export const COUPLE = { a: 'Jash', b: 'Vitika', dates: '16 – 19 January 2027', city: 'Coimbatore' };

const DRESS = {
  kalyanam: 'Celebrate in vibrant South Indian style! Think elegant silk sarees, half sarees, veshti paired with shirts or kurtas, and traditional festive ensembles.',
  mayra: 'Celebrate in timeless Indian elegance with beautiful sarees, lehengas, anarkalis, kurta sets and bandhgalas. Embrace the festive spirit with a touch of tradition and glamour!',
  sangeet: 'Get ready to shine! Bring out your glamorous gowns, chic dresses, stylish jackets and elegant bandhgalas. Think festive glamour, a touch of sparkle and your best party look!',
  shaadi: 'Celebrate in soft pastels and your finest traditional attire, from classic kurtas and sherwanis to graceful sarees and lehengas. Keep it elegant, timeless and festive!',
  reception: 'Celebrate in style with drape sarees, elegant gowns, Indo-western ensembles, classic blazers and suits. Keep it chic, classy and glamorous!',
};

export const EVENTS = [
  {
    id: 'vinayak', name: 'Vinayak Poojan', name2: '& Vivala', accent: '#B4583A',
    day: 'Saturday', date: 16, start: '2027-01-16T10:00:00+05:30', hours: 4,
    lines: ['10 A.M. onwards', 'Followed by lunch'],
    venue: 'Rajasthani Nivas', address: 'Coimbatore', maps: 'Rajasthani Nivas Coimbatore',
    sky: ['#FFF1E0', '#F6DEC4'], tap: 'Tap Ganpati Bappa, the bell and the puja thali',
  },
  {
    id: 'nikasi', name: 'Nikasi', accent: '#A8323C',
    day: 'Saturday', date: 16, start: '2027-01-16T16:00:00+05:30', hours: 2,
    lines: ['4 P.M. onwards'],
    venue: 'Our Residence', address: '82, Bashyakarulya Road, 2 B Srivari Amrit, R S Puram, Coimbatore',
    maps: '82 Bashyakarlu Road Srivari Amrit R S Puram Coimbatore',
    sky: ['#FFF1EC', '#F8DADB'], tap: 'Tap the ghodi, the umbrella and the flower arch',
  },
  {
    id: 'kalyanam', name: 'Kalyanam', name2: 'Kondattam', accent: '#B5577A',
    day: 'Sunday', date: 17, start: '2027-01-17T12:00:00+05:30', hours: 3,
    lines: ['12 Noon onwards'],
    venue: 'Le Méridien Hotel', sub: 'Food Court', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    sky: ['#FFF7E8', '#F2E6D2'], dress: 'kalyanam', dressTitle: 'Kalyanam Kondattam', tap: 'Tap the pavilion, the counters and the pookalam',
  },
  {
    id: 'mayra', name: 'Mama Ka Pyaar', accent: '#8E2F4C',
    day: 'Sunday', date: 17, start: '2027-01-17T15:00:00+05:30', hours: 3,
    lines: ['3 P.M. onwards'],
    venue: 'Le Méridien Hotel', sub: 'Banquet 1 & 2', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    sky: ['#FFF1F0', '#F8D9DC'], dress: 'mayra', dressTitle: 'Mayra', tap: 'Tap the diwan, the sweets and the gifts',
  },
  {
    id: 'sangeet', name: 'Sangeet', accent: '#9E4466',
    day: 'Sunday', date: 17, start: '2027-01-17T19:00:00+05:30', hours: 5,
    lines: ['7 P.M. onwards'],
    venue: 'Le Méridien Hotel', sub: 'Banquet', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    sky: ['#FFF0F2', '#F7D3DC'], dress: 'sangeet', dressTitle: 'Sangeet Symphony', tap: 'Tap the disco ball to start the music',
  },
  {
    id: 'baraat', name: 'Baraat', accent: '#B5562F',
    day: 'Monday', date: 18, start: '2027-01-18T10:00:00+05:30', hours: 1.5,
    lines: ['10 A.M. onwards'],
    venue: 'Le Méridien Hotel', sub: 'Lobby', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    sky: ['#FFF4E6', '#FBE1C8'], dress: 'shaadi', dressTitle: 'Wedding', tap: 'Tap the car, the band and the dancers',
  },
  {
    id: 'shaadi', name: 'Shaadi', accent: '#8E2F3C',
    day: 'Monday', date: 18, start: '2027-01-18T11:30:00+05:30', hours: 3,
    lines: ['Varmala · 11:30 A.M.', 'Pheras · 12:39 P.M.'],
    venue: 'Le Méridien Hotel', sub: 'Pool side', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    sky: ['#FFF3F0', '#F9DCDC'], dress: 'shaadi', dressTitle: 'Wedding', tap: 'Tap the sacred fire, the bell and the pool',
  },
  {
    id: 'reception', name: 'Reception', accent: '#5E2B5E',
    day: 'Monday', date: 18, start: '2027-01-18T18:30:00+05:30', hours: 4,
    lines: ['6:30 P.M. onwards', '(Pre-sunset dinner arranged)'],
    venue: 'Banyan Meadows', address: 'Coimbatore', maps: 'Banyan Meadows Coimbatore',
    sky: ['#4B3D4E', '#251D2B'], night: true, dress: 'reception', dressTitle: 'Reception', tap: 'Tap the trees, the arch and the bar',
  },
  {
    id: 'checkout', name: 'Checkout', accent: '#9E4466',
    day: 'Tuesday', date: 19, start: '2027-01-19T10:00:00+05:30', hours: 2,
    lines: ['Post-wedding rituals & checkout', '10 A.M. onwards'],
    venue: 'Le Méridien Hotel', address: 'Coimbatore', maps: 'Le Meridien Coimbatore',
    note: 'Hoping to see you at the wedding!',
    sky: ['#FFF3EC', '#F6DCD6'], tap: 'Tap the luggage trolley and the farewell board',
  },
];

export const DRESS_TEXT = DRESS;

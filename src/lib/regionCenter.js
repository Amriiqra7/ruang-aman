// Bounding boxes for the 34 provinces, so picking a region can move a map
// without a geocoding service (the region API returns ids and names only).
// Coordinates are [south, west, north, east].
const BOXES = {
  11: [2.0, 95.0, 6.2, 98.5], // Aceh
  12: [0.0, 97.0, 4.8, 100.4], // Sumatera Utara
  13: [-2.5, 98.4, 1.0, 101.8], // Sumatera Barat
  14: [-1.6, 100.0, 2.5, 105.0], // Riau
  15: [-2.5, 101.0, 0.0, 104.5], // Jambi
  16: [-4.9, 102.0, -1.5, 106.2], // Sumatera Selatan
  17: [-5.4, 101.0, -2.2, 103.5], // Bengkulu
  18: [-5.8, 103.0, -4.0, 105.9], // Lampung
  19: [-4.0, 104.5, 0.5, 108.5], // Kepulauan Bangka Belitung
  21: [-1.0, 103.0, 4.5, 109.5], // Kepulauan Riau
  31: [-6.5, 106.4, -5.1, 107.0], // DKI Jakarta
  32: [-7.9, 105.9, -5.8, 108.8], // Jawa Barat
  33: [-8.2, 108.5, -5.2, 111.7], // Jawa Tengah
  34: [-8.2, 110.0, -7.5, 110.9], // DI Yogyakarta
  35: [-8.8, 111.0, -5.5, 114.6], // Jawa Timur
  36: [-7.1, 105.2, -5.7, 106.8], // Banten
  51: [-9.0, 114.4, -8.0, 115.8], // Bali
  52: [-9.1, 115.7, -8.0, 119.0], // Nusa Tenggara Barat
  53: [-11.0, 119.0, -8.0, 125.2], // Nusa Tenggara Timur
  61: [-3.2, 108.7, 1.5, 114.0], // Kalimantan Barat
  62: [-4.0, 111.5, -0.4, 115.5], // Kalimantan Tengah
  63: [-4.6, 114.0, -1.2, 116.9], // Kalimantan Selatan
  64: [-1.0, 114.0, 4.4, 119.0], // Kalimantan Timur
  65: [1.0, 114.5, 4.7, 118.5], // Kalimantan Utara
  71: [-0.6, 118.6, 1.7, 125.4], // Sulawesi Utara
  72: [-2.4, 119.5, 1.5, 124.9], // Sulawesi Tengah
  73: [-7.0, 118.8, -2.6, 120.6], // Sulawesi Selatan
  74: [-6.4, 120.2, -2.0, 124.4], // Sulawesi Tenggara
  75: [0.2, 119.5, 1.3, 123.5], // Gorontalo
  76: [-6.5, 118.5, -0.5, 120.5], // Sulawesi Barat
  81: [-8.3, 125.8, -5.5, 131.5], // Maluku
  82: [-3.0, 125.0, 2.7, 130.0], // Maluku Utara
  91: [-5.5, 130.5, 0.5, 141.0], // Papua Barat
  92: [-9.5, 130.0, 0.0, 141.1], // Papua
};

// A city code starts with its province code (e.g. 3578 → 35), which is all the
// city list gives apart from its name.
export function regionCenter({ province_id, city } = {}) {
  const box = BOXES[String(province_id || '')];
  if (!box) return null;
  const [south, west, north, east] = box;
  // The bounds are what makes the view land on the region; the centre alone
  // can sit on water for island provinces. A city keeps the province box —
  // the region API carries no city geometry.
  return {
    latitude: (south + north) / 2,
    longitude: (west + east) / 2,
    bounds: [
      [south, west],
      [north, east],
    ],
    city: city || '',
  };
}

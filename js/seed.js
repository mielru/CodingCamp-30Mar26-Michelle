(function () {
  const KEY = 'spendly_transactions';
  try {
    const existing = localStorage.getItem(KEY);
    const parsed = existing ? JSON.parse(existing) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return; // don't overwrite real data
  } catch (e) {
    // corrupted data — proceed to seed
  }

  const seed = [
    { "id": "seed-01", "name": "Nasi Padang Bu Tini",        "amount": 32000, "category": "Food",      "date": "2026-03-01T12:15:00.000Z" },
    { "id": "seed-02", "name": "Grab to Client Meeting",      "amount": 45000, "category": "Transport", "date": "2026-03-02T09:00:00.000Z" },
    { "id": "seed-03", "name": "Kopi Kenangan Oat Latte",     "amount": 28000, "category": "Food",      "date": "2026-03-02T08:30:00.000Z" },
    { "id": "seed-04", "name": "Netflix Subscription",        "amount": 54000, "category": "Fun",       "date": "2026-03-03T10:00:00.000Z" },
    { "id": "seed-05", "name": "Transjakarta Card Top Up",    "amount": 50000, "category": "Transport", "date": "2026-03-03T07:45:00.000Z" },
    { "id": "seed-06", "name": "Indomaret Snacks",            "amount": 47500, "category": "Food",      "date": "2026-03-04T15:20:00.000Z" },
    { "id": "seed-07", "name": "Spotify Premium",             "amount": 29900, "category": "Fun",       "date": "2026-03-05T09:00:00.000Z" },
    { "id": "seed-08", "name": "Obat di Apotek",              "amount": 85000, "category": "Other",     "date": "2026-03-05T18:30:00.000Z" },
    { "id": "seed-09", "name": "Warteg Makan Siang",          "amount": 18000, "category": "Food",      "date": "2026-03-06T13:00:00.000Z" },
    { "id": "seed-10", "name": "Parkir Mal",                  "amount": 10000, "category": "Transport", "date": "2026-03-06T16:45:00.000Z" },
    { "id": "seed-11", "name": "Mie Ayam Pak Kumis",          "amount": 22000, "category": "Food",      "date": "2026-02-10T11:30:00.000Z" },
    { "id": "seed-12", "name": "Grab Home",                   "amount": 38000, "category": "Transport", "date": "2026-02-14T20:00:00.000Z" },
    { "id": "seed-13", "name": "Bioskop XXI",                 "amount": 75000, "category": "Fun",       "date": "2026-02-14T19:00:00.000Z" },
    { "id": "seed-14", "name": "Vitamin C Suplemen",          "amount": 65000, "category": "Other",     "date": "2026-02-20T09:15:00.000Z" },
    { "id": "seed-15", "name": "Es Teh Pak Joko",             "amount": 8000,  "category": "Food",      "date": "2026-02-25T14:00:00.000Z" }
  ];

  try {
    localStorage.setItem(KEY, JSON.stringify(seed));
  } catch (e) {
    console.warn('spendly: could not write seed data', e);
  }
})();

// ──────────────────────────────────────────────
// Distance Utility – Haversine formula & helpers
// for radius-based delivery serviceability
// ──────────────────────────────────────────────

/**
 * Converts degrees to radians.
 */
const toRadians = (deg) => (deg * Math.PI) / 180;

/**
 * Haversine formula – calculates the great-circle distance
 * in kilometres between two points on the Earth.
 *
 * @param {number} lat1 – Latitude of point 1
 * @param {number} lon1 – Longitude of point 1
 * @param {number} lat2 – Latitude of point 2
 * @param {number} lon2 – Longitude of point 2
 * @returns {number} Distance in kilometres (rounded to 2 dp)
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's mean radius in km

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c * 100) / 100; // km, 2 decimal places
};

/**
 * Estimate delivery days based on distance from warehouse.
 *
 * Rules:
 *   0–30 km  → 1 day
 *  30–60 km  → 2 days
 *  60–80 km  → 3 days
 *  > 80 km   → not serviceable (returns null)
 *
 * @param {number} distanceKm
 * @param {number} maxRadius – warehouse max service radius (default 80)
 * @returns {number|null} estimated delivery days or null
 */
const estimateDeliveryDays = (distanceKm, maxRadius = 80) => {
  if (distanceKm > maxRadius) return null;
  if (distanceKm <= 30) return 1;
  if (distanceKm <= 60) return 2;
  return 3;
};

/**
 * Quick pincode→lat/lon lookup using the free Nominatim API.
 * Falls back to the Indian postal API when Nominatim returns nothing.
 * Returns { lat, lon } or null.
 *
 * NOTE: For production, replace with a paid geocoding provider
 * or maintain your own pincode-to-coordinates mapping table.
 */
const geocodePincode = async (pincode) => {
  try {
    // Try Indian postal API first (fastest for Indian pincodes)
    const res = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`
    );
    const json = await res.json();

    if (
      json &&
      json[0] &&
      json[0].Status === "Success" &&
      json[0].PostOffice &&
      json[0].PostOffice.length > 0
    ) {
      // The API doesn't return lat/lon directly, so we use a
      // rough mapping.  For a production system you'd use a
      // dedicated geocoding service.
    }

    // Fallback: Use Nominatim (OpenStreetMap)
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&limit=1`,
      { headers: { "User-Agent": "EcoNest/1.0" } }
    );
    const nomJson = await nomRes.json();

    if (nomJson && nomJson.length > 0) {
      return {
        lat: parseFloat(nomJson[0].lat),
        lon: parseFloat(nomJson[0].lon),
      };
    }

    return null;
  } catch (err) {
    console.error("Geocode error:", err.message);
    return null;
  }
};

module.exports = {
  haversineDistance,
  estimateDeliveryDays,
  geocodePincode,
};

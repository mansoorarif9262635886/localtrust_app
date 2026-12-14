(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LocalTrustGeo = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const SESSION_GEO_KEY = "localtrust_detected_location_v1";

  const FALLBACK_LOCALITIES = [
    { label: "Kazipara, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7294, lng: 88.4848 },
    { label: "Colony More, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7259, lng: 88.4814 },
    { label: "Nandagarh, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7242, lng: 88.4748 },
    { label: "Banamalipur, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7204, lng: 88.4829 },
    { label: "Ramkrishnapur, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7192, lng: 88.4728 },
    { label: "Champadali More, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7221, lng: 88.4864 },
    { label: "Kalikapur, Barasat", neighborhood: "Barasat, Kolkata, West Bengal", lat: 22.7158, lng: 88.4872 },
    { label: "Madhyamgram, Kolkata", neighborhood: "North 24 Parganas, West Bengal", lat: 22.6924, lng: 88.4654 },
    { label: "Salt Lake Sector V, Kolkata", neighborhood: "Kolkata, West Bengal", lat: 22.5726, lng: 88.4312 },
  ];

  function getSavedDetectedLocation() {
    try {
      const raw = sessionStorage.getItem(SESSION_GEO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveDetectedLocation(loc) {
    try {
      sessionStorage.setItem(SESSION_GEO_KEY, JSON.stringify(loc));
    } catch {}
    return loc;
  }

  function formatLocalityFromNominatim(data) {
    const addr = (data && data.address) || {};
    const primary =
      addr.neighbourhood ||
      addr.suburb ||
      addr.residential ||
      addr.quarter ||
      addr.village ||
      addr.hamlet ||
      addr.road ||
      "";
    const secondary = addr.town || addr.city_district || addr.city || addr.county || "";
    const state = addr.state || "";
    const postcode = addr.postcode || "";

    const parts = [];
    if (primary) parts.push(primary);
    if (secondary && secondary.toLowerCase() !== primary.toLowerCase()) parts.push(secondary);

    let approximateArea = parts.join(", ");
    if (!approximateArea) {
      approximateArea = state || "Barasat, Kolkata";
    }
    if (postcode && !approximateArea.includes(postcode)) {
      approximateArea += ` (${postcode})`;
    }

    const neighborhood = [secondary || primary || "Barasat", state || "West Bengal"]
      .filter(Boolean)
      .join(", ");

    return { approximateArea, neighborhood };
  }

  async function reverseGeocode(lat, lng) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=16&addressdetails=1`;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5500) : null;
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error(`Reverse geocode HTTP ${res.status}`);
      const data = await res.json();
      return formatLocalityFromNominatim(data);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function getBrowserPosition(timeoutMs = 8000, { fresh = false } = {}) {
    return new Promise((resolve, reject) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        reject(new Error("Geolocation is not supported on this browser/device."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          const msg =
            err && err.code === 1
              ? "Location permission denied. Select your locality manually below."
              : err && err.code === 3
                ? "Location lookup timed out. Select your locality manually below."
                : "Could not detect GPS location. Select your locality manually below.";
          const wrapped = new Error(msg);
          wrapped.code = err ? err.code : 0;
          reject(wrapped);
        },
        {
          enableHighAccuracy: Boolean(fresh),
          timeout: timeoutMs,
          maximumAge: fresh ? 0 : 60000,
        }
      );
    });
  }

  async function detectCurrentLocation({ timeoutMs = 8000, fresh = false } = {}) {
    const { lat, lng } = await getBrowserPosition(timeoutMs, { fresh });
    let readable = {
      approximateArea: "Kazipara, Barasat",
      neighborhood: "Barasat, Kolkata, West Bengal",
    };
    try {
      readable = await reverseGeocode(lat, lng);
    } catch {
      // Keep coordinates private even if reverse geocode fails; approximate label falls back cleanly
      readable = {
        approximateArea: "Barasat, Kolkata",
        neighborhood: "Barasat, Kolkata, West Bengal",
      };
    }

    return saveDetectedLocation({
      lat,
      lng,
      approximateArea: readable.approximateArea,
      neighborhood: readable.neighborhood,
      source: "gps",
      detectedAt: Date.now(),
    });
  }

  function getCoordsForLocality(label) {
    const lower = String(label || "").toLowerCase();
    const match = FALLBACK_LOCALITIES.find(
      (l) => lower.includes(l.label.split(",")[0].toLowerCase()) || l.label.toLowerCase() === lower
    );
    if (match) return { lat: match.lat, lng: match.lng, neighborhood: match.neighborhood };
    return { lat: 22.7248, lng: 88.4789, neighborhood: "Barasat, Kolkata, West Bengal" };
  }

  function setManualLocality(label) {
    const clean = String(label || "").trim() || "Kazipara, Barasat";
    const ref = getCoordsForLocality(clean);
    return saveDetectedLocation({
      lat: ref.lat,
      lng: ref.lng,
      approximateArea: clean,
      neighborhood: ref.neighborhood,
      source: "manual",
      detectedAt: Date.now(),
    });
  }

  return {
    FALLBACK_LOCALITIES,
    getSavedDetectedLocation,
    saveDetectedLocation,
    detectCurrentLocation,
    reverseGeocode,
    getCoordsForLocality,
    setManualLocality,
  };
});

/**
 * CRAVINGS LOCKED – Interactive Map Controller (Leaflet + OpenStreetMap)
 */

let mapInstance = null;
let markersLayer = null;

export function initInteractiveMap(containerId, places, onSelectPlace) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  if (typeof window.L === 'undefined') {
    container.innerHTML = `
      <div class="empty-state" style="height:100%;display:grid;place-items:center;text-align:center;">
        <div>
          <p><strong>Interactive map could not load.</strong></p>
          <p>Please check your internet connection so Leaflet &amp; OpenStreetMap tiles can load.</p>
        </div>
      </div>`;
    return null;
  }

  if (!mapInstance) {
    // Centered on Tamil Nadu & Kerala region
    mapInstance = window.L.map(containerId).setView([10.5, 77.6], 7);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapInstance);
    markersLayer = window.L.layerGroup().addTo(mapInstance);
  }

  updateMapMarkers(places, onSelectPlace);
  return mapInstance;
}

export function updateMapMarkers(places, onSelectPlace) {
  if (!mapInstance || !markersLayer || typeof window.L === 'undefined') return;
  markersLayer.clearLayers();

  const mappable = places.filter((p) => Array.isArray(p.coordinates) && p.coordinates.length === 2);
  const markerColor =
    getComputedStyle(document.documentElement).getPropertyValue('--map-marker').trim() || '#FF6B6B';

  const bounds = [];

  mappable.forEach((place) => {
    const [lat, lng] = place.coordinates;
    bounds.push([lat, lng]);

    const marker = window.L.circleMarker([lat, lng], {
      radius: 9,
      fillColor: markerColor,
      color: '#FFFFFF',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.9,
    });

    const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`;
    const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    marker.bindPopup(`
      <div style="min-width:190px;color:#111827;font-family:sans-serif;">
        <strong>${place.name}</strong><br/>
        <span style="font-size:12px;color:#4b5563;">${place.category} &bull; ${place.district}, ${place.state}</span><br/>
        <span style="font-size:12px;">${place.priceRange}</span><br/>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
          <a href="${osmUrl}" target="_blank" rel="noopener" style="color:#6d28d9;font-weight:600;font-size:12px;">OpenStreetMap</a>
          <a href="${gmapsUrl}" target="_blank" rel="noopener" style="color:#2563eb;font-weight:600;font-size:12px;">Google Maps</a>
        </div>
      </div>
    `);

    marker.on('click', () => {
      if (typeof onSelectPlace === 'function') {
        onSelectPlace(place);
      }
    });

    marker.addTo(markersLayer);
  });

  if (bounds.length > 0) {
    mapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
  }
}

export function focusMapOnPlace(place) {
  if (!mapInstance || !Array.isArray(place?.coordinates)) return;
  mapInstance.setView(place.coordinates, 13, { animate: true });
}

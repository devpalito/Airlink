import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function pin(color, label) {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:26px;height:26px">
      <div style="position:absolute;inset:0;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>
      <div style="position:absolute;inset:-8px;border-radius:9999px;border:2px solid ${color};opacity:.35"></div>
      ${label ? `<div style="position:absolute;left:50%;top:30px;transform:translateX(-50%);white-space:nowrap;font-size:10px;font-weight:600;color:#0a2138;background:#fff;padding:2px 6px;border-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.2)">${label}</div>` : ''}
    </div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

// Curved great-circle-ish path between two points
function curve(a, b, steps = 64) {
  const points = [];
  const mx = (a.lat + b.lat) / 2;
  const my = (a.lng + b.lng) / 2;
  const dx = b.lat - a.lat;
  const dy = b.lng - a.lng;
  const cx = mx - dy * 0.18;
  const cy = my + dx * 0.18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) * (1 - t) * a.lat + 2 * (1 - t) * t * cx + t * t * b.lat;
    const lng = (1 - t) * (1 - t) * a.lng + 2 * (1 - t) * t * cy + t * t * b.lng;
    points.push([lat, lng]);
  }
  return points;
}

export default function MapView({ departure, arrival, progress = 0, departureLabel, arrivalLabel, height = 340 }) {
  const ref = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!ref.current || !departure || !arrival) return undefined;

    const map = L.map(ref.current, {
      scrollWheelZoom: false,
      attributionControl: true,
      zoomControl: true,
    });
    mapRef.current = map;

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const path = curve(departure, arrival);
    L.polyline(path, { color: '#0a2138', weight: 3, opacity: 0.35, dashArray: '6 8' }).addTo(map);
    const done = path.slice(0, Math.max(1, Math.round(path.length * Math.min(1, Math.max(0, progress)))));
    L.polyline(done, { color: '#ff6a33', weight: 4 }).addTo(map);

    L.marker([departure.lat, departure.lng], { icon: pin('#0a2138', departureLabel || 'Origin') }).addTo(map);
    L.marker([arrival.lat, arrival.lng], { icon: pin('#ff6a33', arrivalLabel || 'Destination') }).addTo(map);

    const current = done[done.length - 1];
    if (progress > 0 && progress < 1) {
      L.marker(current, { icon: pin('#16a34a', 'Current position') }).addTo(map);
    }

    map.fitBounds(L.latLngBounds(path), { padding: [40, 40] });
    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [departure, arrival, progress, departureLabel, arrivalLabel]);

  if (!departure || !arrival) return null;

  return (
    <div className="overflow-hidden rounded-xl border" style={{ height }}>
      <div ref={ref} style={{ height: '100%', width: '100%' }} />
    </div>
  );
}

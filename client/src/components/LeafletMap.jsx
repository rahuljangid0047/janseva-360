import { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  COMPLAINT_CATEGORIES,
  DEFAULT_MAP_CENTER,
  STATUS_COLORS,
} from '../utils/constants';

function createPinIcon(color, active = false) {
  const size = active ? 36 : 28;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 8}" viewBox="0 0 28 36">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.27 21.73 0 14 0z" fill="${color}" stroke="#ffffff" stroke-width="2.2"/>
      <circle cx="14" cy="13.5" r="5" fill="#ffffff"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-leaflet-pin',
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 6],
    popupAnchor: [0, -(size + 2)],
  });
}

function getMarkerColor(complaint, colorBy) {
  if (colorBy === 'category') {
    const found = COMPLAINT_CATEGORIES.find((c) => c.name === complaint.category);
    return found?.color || '#2563EB';
  }
  return STATUS_COLORS[complaint.status]?.hex || '#2563EB';
}

/**
 * Reusable Leaflet + OpenStreetMap map component.
 * Supports:
 * - mode="picker": click anywhere on map to select lat/lng
 * - mode="view": renders complaint markers with color-coding & click callbacks
 */
export default function LeafletMap({
  mode = 'view',
  center = DEFAULT_MAP_CENTER,
  zoom = 13,
  selectedPosition = null,
  onSelectPosition,
  complaints = [],
  colorBy = 'status',
  activeComplaintId = null,
  onSelectComplaint,
  heightClass = 'h-[420px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const pickerMarkerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      pickerMarkerRef.current = null;
    };
  }, []);

  // Picker click handler
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker') return;

    const handleClick = (e) => {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      onSelectPosition?.({ lat, lng });
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [mode, onSelectPosition]);

  // Update picker pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker') return;

    if (selectedPosition && Number.isFinite(selectedPosition.lat) && Number.isFinite(selectedPosition.lng)) {
      const latlng = [selectedPosition.lat, selectedPosition.lng];
      if (!pickerMarkerRef.current) {
        pickerMarkerRef.current = L.marker(latlng, {
          icon: createPinIcon('#1D4ED8', true),
        }).addTo(map);
      } else {
        pickerMarkerRef.current.setLatLng(latlng);
      }
      map.setView(latlng, Math.max(map.getZoom(), 14), { animate: true });
    }
  }, [mode, selectedPosition]);

  // Update view markers
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer || mode !== 'view') return;

    layer.clearLayers();

    for (const c of complaints) {
      const lat = Number(c.location?.lat);
      const lng = Number(c.location?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const isActive = activeComplaintId && (c.id === activeComplaintId || c.trackingId === activeComplaintId);
      const color = getMarkerColor(c, colorBy);
      const marker = L.marker([lat, lng], {
        icon: createPinIcon(color, isActive),
      });

      const safeTitle = String(c.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeAddr = String(c.location?.address || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      marker.bindPopup(`
        <div style="min-width:210px;font-family:Inter,sans-serif;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:11px;font-weight:700;color:#1D4ED8;">${c.trackingId}</span>
            <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#F1F5F9;color:#0F172A;">${c.status}</span>
          </div>
          <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:4px;">${safeTitle}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:4px;">${c.category}</div>
          <div style="font-size:11px;color:#64748B;">${safeAddr}</div>
        </div>
      `);

      marker.on('click', () => {
        onSelectComplaint?.(c);
      });

      marker.addTo(layer);

      if (isActive) {
        map.setView([lat, lng], 15, { animate: true });
        marker.openPopup();
      }
    }
  }, [mode, complaints, colorBy, activeComplaintId, onSelectComplaint]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}
    />
  );
}

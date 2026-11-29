'use client';

import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// A read-only Leaflet map built on the plain API instead of react-leaflet.
//
// react-leaflet's MapContainer creates the Leaflet instance inside a ref
// callback and removes it in an effect cleanup. React 19 runs effects twice in
// development, so the container can be torn down while child layers (TileLayer)
// still mount into the removed map — the
// `Cannot read properties of undefined (reading 'appendChild')` crash on the
// detail pages. Owning the map here means one imperative instance with one
// explicit teardown, and no lifecycle race.

const hasCoords = (row) =>
  row != null &&
  row.latitude !== '' &&
  row.latitude != null &&
  row.longitude !== '' &&
  row.longitude != null &&
  Number.isFinite(Number(row.latitude)) &&
  Number.isFinite(Number(row.longitude));

// Risk colour for the heat fill; unknown risk falls back to the plum accent.
const RISK_COLOR = { tinggi: '#B4392A', sedang: '#C98A18', rendah: '#2F7D55' };
const heatColor = (area) =>
  RISK_COLOR[String(area.risk_level || '').toLowerCase()] || '#514B7D';
const heatWeight = (area) => {
  const n = Number(area.reports_count ?? area.count ?? 1);
  return Math.min(0.45, 0.16 + Math.min(n, 10) * 0.03);
};

// Keep the marker a divIcon: Leaflet's default icon paths 404 under the bundler.
function buildIcon() {
  return L.divIcon({
    className: '',
    html: '<span style="display:block;width:14px;height:14px;border-radius:50%;background:#514B7D;border:3px solid #fff;box-shadow:0 0 0 2px rgba(81,75,125,.35)"></span>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

// Bounds of every circle *including its radius*; fitting only centre points
// clipped the wider circles, which read as "some locations are missing".
const padDegrees = (meters) => (Math.max(meters, 40) * 1.25) / 111320;

function boundsOf(circles) {
  let south = Infinity;
  let west = Infinity;
  let north = -Infinity;
  let east = -Infinity;
  circles.forEach((c) => {
    if (!hasCoords(c)) return;
    const lat = Number(c.latitude);
    const lng = Number(c.longitude);
    const dLat = padDegrees(Number(c.radius) || 0);
    const dLng = dLat / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    south = Math.min(south, lat - dLat);
    north = Math.max(north, lat + dLat);
    west = Math.min(west, lng - dLng);
    east = Math.max(east, lng + dLng);
  });
  if (!Number.isFinite(south)) return null;
  return [
    [south, west],
    [north, east],
  ];
}

export default function CampusMapClient({
  latitude,
  longitude,
  radius = 0,
  areas = [],
  height = 300,
  focusArea = null,
  activeAreaId = null,
}) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  // Layers are redrawn from props, so a data change never leaves stale circles.
  const layersRef = useRef(null);

  // One map for the life of the component; the effect has no data dependency,
  // so re-rendering the page can never recreate it.
  useEffect(() => {
    if (!hostRef.current || mapRef.current) return undefined;
    const map = L.map(hostRef.current, {
      scrollWheelZoom: true,
      zoomControl: true,
      attributionControl: true,
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    layersRef.current = L.layerGroup().addTo(map);
    // Indonesia overview, not one city: when the data is empty or fully masked
    // the map must not pretend a specific campus exists. Real bounds override
    // this as soon as any point is passed in.
    map.setView([-2.5, 118], 5);
    mapRef.current = map;

    // The card may still be measuring on first paint; Leaflet caches a wrong
    // size and leaves the tile grid blank.
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(hostRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  // Pins, heat circles and hover labels.
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    layers.clearLayers();

    areas.filter(hasCoords).forEach((area) => {
      const active = activeAreaId && area.id === activeAreaId;
      const color = heatColor(area);
      // The circle is the area it names, not a decorative dot: its radius is
      // the location's own radius whenever one exists.
      const heatRadius = Number(area.radius) || 60;
      const circle = L.circle([Number(area.latitude), Number(area.longitude)], {
        radius: Math.max(heatRadius, 40),
        color,
        weight: active ? 3 : 1.5,
        fillColor: color,
        // Zero alpha would make the circle a non-target and the hover label
        // would never appear.
        fillOpacity: active ? 0.4 : Math.max(heatWeight(area), 0.18),
      });
      const parts = [
        area.name || 'Lokasi',
        area.radius ? `${area.radius} m` : '',
        area.reports_count != null ? `${area.reports_count} laporan` : '',
      ].filter(Boolean);
      circle.bindTooltip(parts.join(' · '), {
        direction: 'top',
        offset: [0, -6],
        opacity: 1,
        className: 'ruang-aman-map-tip',
      });
      circle.addTo(layers);
    });

    if (hasCoords({ latitude, longitude })) {
      if (Number(radius) > 0) {
        L.circle([Number(latitude), Number(longitude)], {
          radius: Number(radius),
          color: '#514B7D',
          weight: 1.5,
          fillColor: '#514B7D',
          fillOpacity: 0.08,
          interactive: false,
        }).addTo(layers);
      }
      L.marker([Number(latitude), Number(longitude)], { icon: buildIcon() }).addTo(layers);
    }
  }, [areas, activeAreaId, latitude, longitude, radius]);

  // Camera: a focused location wins; otherwise frame the campus and every point.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (focusArea && hasCoords(focusArea)) {
      const lat = Number(focusArea.latitude);
      const lng = Number(focusArea.longitude);
      const dLat = padDegrees(Number(focusArea.radius) || 60) * 2.2;
      const dLng = dLat / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
      map.fitBounds(
        [
          [lat - dLat, lng - dLng],
          [lat + dLat, lng + dLng],
        ],
        { animate: true }
      );
      return;
    }

    const bounds = boundsOf([
      ...areas.filter(hasCoords),
      ...(hasCoords({ latitude, longitude })
        ? [{ latitude, longitude, radius: Number(radius) || 0 }]
        : []),
    ]);
    if (bounds) map.fitBounds(bounds, { padding: [16, 16], animate: false });
  }, [areas, focusArea, latitude, longitude, radius]);

  return (
    <Box
      sx={{
        height,
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid #E8E5F0',
        bgcolor: '#F2F1F5',
        // Leaflet tooltips are not React nodes, so they are styled from here.
        '& .ruang-aman-map-tip': {
          bgcolor: '#292738',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 600,
          padding: '6px 9px',
          boxShadow: '0 6px 18px rgba(37, 37, 56, 0.2)',
        },
        '& .ruang-aman-map-tip::before': { borderTopColor: '#292738' },
      }}
    >
      <Box ref={hostRef} sx={{ height: '100%', width: '100%' }} />
    </Box>
  );
}

"use client";

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Rectangle, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet's default marker icons point at relative image paths that 404 under
// the Next bundler, so the marker uses a divIcon. It must be a real L.Icon:
// a plain options object makes Leaflet call .createIcon() on it and throw.
function buildIcon() {
  return L.divIcon({
    className: '',
    html: '<span style="display:block;width:14px;height:14px;border-radius:50%;background:#514B7D;border:3px solid #fff;box-shadow:0 0 0 2px rgba(81,75,125,.35)"></span>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// The map is mounted inside a card that may still be growing, so Leaflet can
// compute a wrong viewport and leave the tile grid blank. Recompute on mount
// and whenever the container resizes.
function ResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 0);
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [map]);

  return null;
}

// One campus location as a square on the map. The API stores a point, not a
// polygon, so each region is a fixed-size box (~120 m across) around it.
const AREA_HALF_SIDE = 0.00055;

function areaBounds(lat, lng) {
  return [
    [Number(lat) - AREA_HALF_SIDE, Number(lng) - AREA_HALF_SIDE],
    [Number(lat) + AREA_HALF_SIDE, Number(lng) + AREA_HALF_SIDE],
  ];
}

function hasCoords(row) {
  return (
    row?.latitude !== undefined &&
    row?.longitude !== undefined &&
    Number.isFinite(Number(row.latitude)) &&
    Number.isFinite(Number(row.longitude))
  );
}

// Coordinates come from a map click, so the read-only inputs can never
// disagree with the pin.
export default function MapPickerClient({
  latitude,
  longitude,
  onPick,
  height = 280,
  areas = [],
  activeId,
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const markerIcon = useMemo(() => buildIcon(), []);

  // Number('') === 0, so an untouched form must be rejected explicitly;
  // otherwise the map jumps to (0,0) and shows open ocean.
  const isSet = (v) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));
  const hasPoint = isSet(latitude) && isSet(longitude);
  // Default view: Surabaya, so the admin starts on campus-scale surroundings
  // instead of an empty ocean or a whole-country zoom.
  const center = hasPoint ? [Number(latitude), Number(longitude)] : [-7.2575, 112.7521];

  if (!ready) return <Box sx={{ height }} />;

  return (
    <Box sx={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #E8E5F0' }}>
      <MapContainer center={center} zoom={hasPoint ? 16 : 12} style={{ height, width: '100%' }} scrollWheelZoom>
        {/* OpenStreetMap tiles are free and keyless; CARTO now asks for a key. */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          detectRetina={false}
        />

        {/* Existing campus regions. The list is already scoped to this campus
            by the API, so another university's areas never reach the map. */}
        {areas.filter(hasCoords).map((area) => {
          const active = area.id && area.id === activeId;
          return (
            <Rectangle
              key={area.id}
              bounds={areaBounds(area.latitude, area.longitude)}
              pathOptions={{
                color: active ? '#3E3960' : '#514B7D',
                weight: active ? 2 : 1,
                fillColor: '#514B7D',
                fillOpacity: active ? 0.22 : 0.1,
              }}
            >
              <Tooltip sticky>{area.name}</Tooltip>
            </Rectangle>
          );
        })}

        {hasPoint && <Marker position={[Number(latitude), Number(longitude)]} icon={markerIcon} />}
        <ClickHandler onPick={onPick} />
        <ResizeHandler />
      </MapContainer>
    </Box>
  );
}

"use client";

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Circle, Tooltip, useMap, useMapEvents } from 'react-leaflet';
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

const distanceMeters = (aLat, aLng, bLat, bLng) => {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

function ClickHandler({ onPick, campusArea }) {
  useMapEvents({
    click(e) {
      // With a campus radius the admin may only pick inside that circle.
      if (campusArea?.radius) {
        const d = distanceMeters(
          campusArea.latitude,
          campusArea.longitude,
          e.latlng.lat,
          e.latlng.lng
        );
        if (d > campusArea.radius) return;
      }
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// The map is mounted inside a card that may still be growing, so Leaflet can
// compute a wrong viewport and leave the tile grid blank. Recompute on mount
// and whenever the container resizes.
// The map mounts before the campus profile arrives, so its initial center is
// only a guess. This recenters whenever the campus area or the picked point
// changes, and fits the circle so the whole campus radius is visible.
function FitToArea({ campusArea, latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    const hasCampus =
      campusArea &&
      Number.isFinite(Number(campusArea.latitude)) &&
      Number.isFinite(Number(campusArea.longitude));

    if (hasCampus) {
      const [lat, lng] = [Number(campusArea.latitude), Number(campusArea.longitude)];
      const meters = Number(campusArea.radius) || 500;
      // Bounds that contain the campus circle with a little margin.
      const dLat = (meters * 1.3) / 111320;
      const dLng = dLat / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
      map.fitBounds(
        [
          [lat - dLat, lng - dLng],
          [lat + dLat, lng + dLng],
        ],
        { animate: false }
      );
      return;
    }

    if (Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude))) {
      map.setView([Number(latitude), Number(longitude)], 16, { animate: false });
    }
  }, [map, campusArea, latitude, longitude]);

  return null;
}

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
  radius = 0,
  campusArea = null,
  onAreaClick,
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

        {/* Existing campus locations, each drawn at its stored radius. The list
            is already scoped to this campus by the API. */}
        {areas.filter(hasCoords).map((area) => {
          const active = area.id && area.id === activeId;
          return (
            <Circle
              key={area.id}
              center={[Number(area.latitude), Number(area.longitude)]}
              radius={Number(area.radius) || 120}
              pathOptions={{
                color: active ? '#3E3960' : '#514B7D',
                weight: active ? 2 : 1,
                fillColor: '#514B7D',
                fillOpacity: active ? 0.16 : 0.08,
              }}
              // The circle must swallow the click; otherwise the map handler
              // also fires and opens the new-location form on top of it.
              bubblingMouseEvents={false}
              eventHandlers={{
                click: () => onAreaClick && onAreaClick(area),
              }}
            >
              <Tooltip sticky>
                {area.name}
                {area.radius ? ` · ${area.radius} m` : ''}
              </Tooltip>
            </Circle>
          );
        })}

        {/* Radius reach: the campus area the reports are grouped into. */}
        {hasPoint && Number(radius) > 0 && (
          <Circle
            center={[Number(latitude), Number(longitude)]}
            radius={Number(radius)}
            pathOptions={{ color: '#514B7D', weight: 1.5, fillColor: '#514B7D', fillOpacity: 0.1 }}
          />
        )}
        {hasPoint && <Marker position={[Number(latitude), Number(longitude)]} icon={markerIcon} />}
        {/* Campus boundary: picks outside this circle are ignored. */}
        {campusArea && (
          <Circle
            center={[campusArea.latitude, campusArea.longitude]}
            radius={campusArea.radius}
            pathOptions={{ color: '#C84B31', weight: 1.5, dashArray: '6 4', fill: false }}
          />
        )}
        <ClickHandler onPick={onPick} campusArea={campusArea} />
        <FitToArea campusArea={campusArea} latitude={latitude} longitude={longitude} />
        <ResizeHandler />
      </MapContainer>
    </Box>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import L from 'leaflet';
import { MapContainer, TileLayer, Circle, Marker, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet's default marker icons point at relative image paths that 404 under
// the Next bundler, so the marker uses a divIcon.
function buildIcon() {
  return L.divIcon({
    className: '',
    html: '<span style="display:block;width:14px;height:14px;border-radius:50%;background:#514B7D;border:3px solid #fff;box-shadow:0 0 0 2px rgba(81,75,125,.35)"></span>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function ClickHandler({ onPick, campusArea }) {
  useMapEvents({
    click(e) {
      if (!onPick) return;
      if (campusArea?.radius) {
        const metres = distanceMeters(
          campusArea.latitude,
          campusArea.longitude,
          e.latlng.lat,
          e.latlng.lng
        );
        if (metres > campusArea.radius) return;
      }
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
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

// Recentres when the campus area, the picked point, or a caller-supplied
// `focus` (a region centre chosen in a dropdown) changes.
// Number('') is 0, which is finite — an untouched form would jump to 0,0
// (open ocean). Treat empty as unset everywhere.
const isSet = (v) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));

function FitToArea({ campusArea, latitude, longitude, focus, focusZoom = 12, fitToPoint = true }) {
  const map = useMap();

  useEffect(() => {
    const hasCampus =
      campusArea &&
      Number.isFinite(Number(campusArea.latitude)) &&
      Number.isFinite(Number(campusArea.longitude));

    if (hasCampus) {
      const [lat, lng] = [Number(campusArea.latitude), Number(campusArea.longitude)];
      const meters = Number(campusArea.radius) || 500;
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

    // `fitToPoint` is off while a row is being edited: the camera must not
    // chase the form pin every time a field changes, which read as the map
    // resetting on every add/edit click.
    if (fitToPoint && isSet(latitude) && isSet(longitude)) {
      map.setView([Number(latitude), Number(longitude)], 16, { animate: false });
      return;
    }
    if (!fitToPoint) return;

    // No pin yet: a region pick only moves the view, never the pin. A region
    // with bounds frames the whole area instead of a guessed centre point.
    if (focus?.bounds) {
      map.fitBounds(focus.bounds, { animate: true });
      return;
    }
    if (focus && isSet(focus.latitude) && isSet(focus.longitude)) {
      map.setView([Number(focus.latitude), Number(focus.longitude)], focusZoom, { animate: true });
    }
  }, [map, campusArea, latitude, longitude, focus, focusZoom, fitToPoint]);

  return null;
}

function ResizeHandler() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 0);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [map]);
  return null;
}

// Coordinates come from a map click, so the read-only inputs can never
// disagree with the pin. Pass `onPick` for a picker, omit it for a viewer.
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
  focus = null,
  focusZoom = 12,
  fitToPoint = true,
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const markerIcon = useMemo(() => buildIcon(), []);

  const hasPoint = isSet(latitude) && isSet(longitude);
  const center = hasPoint ? [Number(latitude), Number(longitude)] : [-7.2575, 112.7521];

  if (!ready) return <Box sx={{ height }} />;

  return (
    <Box sx={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #E8E5F0' }}>
      <MapContainer center={center} zoom={hasPoint ? 16 : 12} style={{ height, width: '100%' }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          detectRetina={false}
        />

        {areas.filter((a) => a?.latitude != null && a?.longitude != null).map((area) => {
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

        {hasPoint && Number(radius) > 0 && (
          <Circle
            center={[Number(latitude), Number(longitude)]}
            radius={Number(radius)}
            pathOptions={{ color: '#514B7D', weight: 1.5, fillColor: '#514B7D', fillOpacity: 0.1 }}
          />
        )}
        {hasPoint && <Marker position={[Number(latitude), Number(longitude)]} icon={markerIcon} />}
        {campusArea && (
          <Circle
            center={[campusArea.latitude, campusArea.longitude]}
            radius={campusArea.radius}
            pathOptions={{ color: '#C84B31', weight: 1.5, dashArray: '6 4', fill: false }}
          />
        )}
        <ClickHandler onPick={onPick} campusArea={campusArea} />
        <FitToArea
          campusArea={campusArea}
          latitude={latitude}
          longitude={longitude}
          focus={focus}
          focusZoom={focusZoom}
          fitToPoint={fitToPoint}
        />
        <ResizeHandler />
      </MapContainer>
    </Box>
  );
}

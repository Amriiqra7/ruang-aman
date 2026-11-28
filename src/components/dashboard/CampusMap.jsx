'use client';

import dynamic from 'next/dynamic';

// Read-only map for detail pages: same Leaflet tiles as the form picker, but
// no click handler and no form state. Dynamic import keeps `window` off the
// server.
const CampusMapClient = dynamic(() => import('./CampusMapClient'), {
  ssr: false,
  loading: () => <div style={{ height: 300 }} />,
});

export default function CampusMap(props) {
  return <CampusMapClient {...props} />;
}

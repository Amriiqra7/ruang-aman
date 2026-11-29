'use client';

import dynamic from 'next/dynamic';

const CampusMapClient = dynamic(() => import('./CampusMapClient'), {
  ssr: false,
  loading: () => <div style={{ height: 300 }} />,
});

export default function CampusMap(props) {
  return <CampusMapClient {...props} />;
}

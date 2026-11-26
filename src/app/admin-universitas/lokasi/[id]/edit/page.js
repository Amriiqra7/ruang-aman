'use client';

import { useParams } from 'next/navigation';
import LocationForm from '@/components/dashboard/LocationForm';
import { campusAdminService } from '@/services/services';

export default function CampusLokasiEditPage() {
  const { id } = useParams();
  return <LocationForm service={campusAdminService} basePath="/admin-universitas/lokasi" locationId={id} />;
}

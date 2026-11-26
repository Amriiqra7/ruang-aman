'use client';

import LocationForm from '@/components/dashboard/LocationForm';
import { campusAdminService } from '@/services/services';

export default function CampusLokasiBaruPage() {
  return <LocationForm service={campusAdminService} basePath="/admin-universitas/lokasi" />;
}

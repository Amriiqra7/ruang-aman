'use client';

import LocationManager from '@/components/dashboard/LocationManager';
import { campusAdminService } from '@/services/services';

export default function CampusLokasiPage() {
  return <LocationManager service={campusAdminService} basePath="/admin-universitas/lokasi" />;
}

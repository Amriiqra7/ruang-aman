'use client';

import DirectoryForm from '@/components/dashboard/DirectoryForm';
import { campusAdminService } from '@/services/services';

export default function CampusDirektoriBaruPage() {
  return <DirectoryForm service={campusAdminService} lockUniversity basePath="/admin-universitas/direktori" />;
}

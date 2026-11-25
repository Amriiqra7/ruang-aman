'use client';

import DirectoryForm from '@/components/dashboard/DirectoryForm';
import { superAdminService } from '@/services/services';

export default function DirektoriBaruPage() {
  return <DirectoryForm service={superAdminService} basePath="/admin/direktori" />;
}

'use client';

import DirectoryManager from '@/components/dashboard/DirectoryManager';
import { superAdminService } from '@/services/services';

export default function AdminDirektoriPage() {
  return <DirectoryManager service={superAdminService} />;
}

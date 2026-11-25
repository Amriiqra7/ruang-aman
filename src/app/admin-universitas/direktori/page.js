'use client';

import { useAuth } from '@/context/AuthContext';
import DirectoryManager from '@/components/dashboard/DirectoryManager';
import { campusAdminService } from '@/services/services';

export default function CampusDirektoriPage() {
  const { user } = useAuth();
  return (
    <DirectoryManager
      service={campusAdminService}
      lockUniversity
      universityId={user?.university_id || ''}
      basePath="/admin-universitas/direktori"
    />
  );
}

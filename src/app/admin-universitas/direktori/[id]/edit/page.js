'use client';

import { useParams } from 'next/navigation';
import DirectoryForm from '@/components/dashboard/DirectoryForm';
import { campusAdminService } from '@/services/services';

export default function CampusDirektoriEditPage() {
  const { id } = useParams();
  return (
    <DirectoryForm
      service={campusAdminService}
      lockUniversity
      entryId={id}
      basePath="/admin-universitas/direktori"
    />
  );
}

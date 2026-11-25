'use client';

import { useParams } from 'next/navigation';
import DirectoryForm from '@/components/dashboard/DirectoryForm';
import { superAdminService } from '@/services/services';

export default function DirektoriEditPage() {
  const { id } = useParams();
  return <DirectoryForm service={superAdminService} entryId={id} basePath="/admin/direktori" />;
}

'use client';

import CategoryManager from '@/components/dashboard/CategoryManager';
import { PageHeader } from '@/components/dashboard/ShellUI';
import { useAuth } from '@/context/AuthContext';
import { campusAdminService } from '@/services/services';

export default function CampusKategoriDirektoriPage() {
  const { user } = useAuth();
  const universityId = user?.university_id || '';
  return (
    <>
      <PageHeader subtitle="Tipe layanan untuk direktori kampusmu." />
      <CategoryManager
        showTitle={false}
        emptyTitle="Belum ada kategori"
        emptyDescription="Tambahkan tipe layanan khusus kampusmu."
        addLabel="Kategori kampus baru"
        withDescription={false}
        service={{
          list: () =>
            campusAdminService
              .directoryCategories()
              .then((data) =>
                (Array.isArray(data) ? data : data?.data || []).filter(
                  (row) => row.university_id && row.university_id === universityId
                )
              ),
          create: (body) => campusAdminService.createDirectoryCategory(body),
          update: (id, body) => campusAdminService.updateDirectoryCategory(id, body),
          remove: (id) => campusAdminService.deleteDirectoryCategory(id),
        }}
      />
    </>
  );
}

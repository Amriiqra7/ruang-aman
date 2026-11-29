'use client';

import CategoryManager from '@/components/dashboard/CategoryManager';
import { PageHeader } from '@/components/dashboard/PortalUI';
import { superAdminService } from '@/services/services';

export default function AdminKategoriDirektoriPage() {
  return (
    <>
      <PageHeader
        subtitle="Tipe layanan untuk direktori bantuan. Kategori global berlaku di semua kampus; kategori khusus hanya untuk satu kampus."
      />
      <CategoryManager
        showTitle={false}
        emptyTitle="Belum ada kategori"
        emptyDescription="Tambahkan tipe layanan agar direktori bisa dikelompokkan."
        addLabel="Kategori baru"
        withDescription={false}
        service={{
          list: () => superAdminService.directoryCategories(),
          create: (body) => superAdminService.createDirectoryCategory(body),
          update: (id, body) => superAdminService.updateDirectoryCategory(id, body),
          remove: (id) => superAdminService.deleteDirectoryCategory(id),
        }}
      />
    </>
  );
}
